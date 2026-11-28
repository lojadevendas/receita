// Verificação diária da loja ChefBook. Corre no GitHub Actions (.github/workflows/verificacao-diaria.yml).
//
// Variáveis de ambiente:
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY  (segredos do repositório)
//   SITE_URL                                  (opcional: endereço público do site)
//   SKIP_BUILD=1                              (opcional: não compilar, para testes rápidos)
//
// Escreve o relatório em relatorio.md e devolve status=ok|alerta em $GITHUB_OUTPUT.
// ATENÇÃO: o repositório é público. O relatório nunca inclui nomes, emails ou telefones de clientes.

import { execSync } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SITE_URL = process.env.SITE_URL?.replace(/\/$/, "");
const H = { apikey: KEY, Authorization: `Bearer ${KEY}` };

const sections = [];
let alert = false;
const ok = (t) => `- ✅ ${t}`;
const bad = (t) => { alert = true; return `- 🔴 ${t}`; };
const warn = (t) => { alert = true; return `- 🟡 ${t}`; };
const info = (t) => `- ⚪ ${t}`;

const hoursSince = (iso) => (Date.now() - new Date(iso).getTime()) / 3_600_000;
const age = (iso) => { const h = hoursSince(iso); return h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} dias`; };
const mt = (n) => `${n} MT`;
const method = (m) => (m === "emola" ? "e-Mola" : "M-Pesa");

async function timed(url, init = {}) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(30_000), redirect: "manual" });
}

async function rest(path) {
  const res = await timed(`${SUPABASE_URL}/rest/v1/${path}`, { headers: H });
  if (!res.ok) throw new Error(`Supabase respondeu HTTP ${res.status} a ${path.split("?")[0]}`);
  return res.json();
}

// ---------- 1. Site no ar ----------
async function checkSite() {
  const out = [];
  if (!SITE_URL) return ["### Site", info("Não verificado: falta a variável SITE_URL no repositório (defina-a depois de publicar o site).")];
  const pages = [["/", "Página inicial"], ["/ebooks", "Loja"], ["/checkout", "Checkout"]];
  for (const [path, label] of pages) {
    try {
      const t = Date.now();
      const res = await timed(SITE_URL + path);
      const ms = Date.now() - t;
      out.push(res.status === 200 ? ok(`${label} responde (${ms} ms)`) : bad(`${label} respondeu HTTP ${res.status}`));
    } catch (e) {
      out.push(bad(`${label} não responde (${e.name === "TimeoutError" ? "mais de 30 s" : e.message})`));
    }
  }
  try {
    const methods = await (await timed(`${SITE_URL}/api/payments/methods`)).json();
    const active = methods.filter((m) => m.configured).map((m) => `${m.label} (${m.mode})`);
    out.push(active.length ? ok(`Métodos de pagamento ativos: ${active.join(", ")}`) : bad("Nenhum método de pagamento ativo: ninguém consegue pagar."));
  } catch (e) {
    out.push(bad(`Não foi possível ler os métodos de pagamento (${e.message})`));
  }
  return ["### Site", ...out];
}

// ---------- 2. Encomendas ----------
async function checkOrders() {
  const out = [];
  const pending = await rest("orders?select=reference,total_mt,payment_method,provider_transaction_id,provider_response,created_at&status=eq.pending&order=created_at.asc");
  const manual = pending.filter((o) => o.provider_response?.mode === "manual");
  const withCode = manual.filter((o) => o.provider_transaction_id);
  const stale = pending.filter((o) => !o.provider_transaction_id && hoursSince(o.created_at) > 48);

  if (withCode.length) {
    out.push(warn(`**${withCode.length} pagamento(s) por confirmar.** O cliente já indicou o código; confirme no SMS e no painel (Encomendas):`));
    for (const o of withCode) out.push(`  - ${o.reference}: ${mt(o.total_mt)} por ${method(o.payment_method)}, código indicado há ${age(o.created_at)}`);
  } else {
    out.push(ok("Nenhum pagamento à espera de confirmação."));
  }
  if (stale.length) {
    out.push(warn(`${stale.length} encomenda(s) parada(s) há mais de 2 dias sem código de pagamento. Contacte o cliente ou cancele no painel:`));
    for (const o of stale) out.push(`  - ${o.reference}: ${mt(o.total_mt)} por ${method(o.payment_method)}, criada há ${age(o.created_at)}`);
  }
  const recent = pending.length - withCode.length - stale.length;
  if (recent > 0) out.push(info(`${recent} encomenda(s) recente(s) à espera de pagamento (menos de 2 dias).`));

  const since = new Date(Date.now() - 86_400_000).toISOString();
  const paid = await rest(`orders?select=total_mt&status=eq.paid&paid_at=gte.${since}`);
  out.push(info(`Vendas confirmadas nas últimas 24 h: ${paid.length} (${mt(paid.reduce((s, o) => s + o.total_mt, 0))}).`));
  return ["### Encomendas", ...out];
}

// ---------- 3. eBooks e PDFs ----------
async function checkEbooks() {
  const out = [];
  const ebooks = await rest("ebooks?select=slug,title,pdf_path&is_published=eq.true&order=title");
  if (!ebooks.length) return ["### eBooks e PDFs", bad("Não há nenhum eBook publicado na loja.")];
  let good = 0;
  for (const e of ebooks) {
    if (!e.pdf_path) { out.push(bad(`"${e.title}" está à venda mas não tem PDF: quem comprar não recebe nada.`)); continue; }
    try {
      const sign = await timed(`${SUPABASE_URL}/storage/v1/object/sign/ebooks-pdf/${encodeURI(e.pdf_path)}`, {
        method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 60 }),
      });
      if (!sign.ok) throw new Error(`link assinado HTTP ${sign.status}`);
      const { signedURL } = await sign.json();
      const file = await timed(`${SUPABASE_URL}/storage/v1${signedURL}`);
      const head = Buffer.from(await file.arrayBuffer()).subarray(0, 5).toString();
      if (!file.ok || head !== "%PDF-") throw new Error(`download HTTP ${file.status}, não é PDF`);
      good++;
    } catch (err) {
      out.push(bad(`O PDF de "${e.title}" não se consegue descarregar (${err.message}).`));
    }
  }
  if (good === ebooks.length) out.unshift(ok(`Os ${good} eBooks publicados têm PDF e o download funciona.`));
  else if (good) out.unshift(info(`${good} de ${ebooks.length} eBooks publicados com download a funcionar.`));
  return ["### eBooks e PDFs", ...out];
}

// ---------- 4. Código e segurança ----------
function run(cmd) {
  try { execSync(cmd, { stdio: "pipe", encoding: "utf8", timeout: 900_000 }); return null; }
  catch (e) { return `${e.stdout ?? ""}${e.stderr ?? ""}`.trim().split("\n").slice(-15).join("\n"); }
}

function checkCode() {
  const out = [];
  const tsc = run("npx tsc --noEmit");
  out.push(tsc ? bad(`Erros de TypeScript:\n\n\`\`\`\n${tsc}\n\`\`\``) : ok("Sem erros de TypeScript."));
  if (process.env.SKIP_BUILD) out.push(info("Compilação não executada (SKIP_BUILD)."));
  else {
    const build = run("npm run build");
    out.push(build ? bad(`A compilação falhou:\n\n\`\`\`\n${build}\n\`\`\``) : ok("O projeto compila sem erros."));
  }
  let audit;
  try { audit = JSON.parse(execSync("npm audit --omit=dev --json", { encoding: "utf8", stdio: "pipe" })); }
  catch (e) { try { audit = JSON.parse(e.stdout); } catch { audit = null; } }
  if (!audit?.metadata) out.push(info("Não foi possível correr a verificação de segurança (npm audit)."));
  else {
    const v = audit.metadata.vulnerabilities;
    const names = (sev) => Object.values(audit.vulnerabilities ?? {}).filter((x) => x.severity === sev).map((x) => x.name);
    if (v.critical || v.high) out.push(bad(`Falhas de segurança nas bibliotecas: ${v.critical} críticas, ${v.high} altas (${[...names("critical"), ...names("high")].join(", ")}). Peça para atualizar as dependências.`));
    else out.push(ok("Sem falhas de segurança críticas ou altas nas bibliotecas."));
    if (v.moderate || v.low) out.push(info(`Falhas menores: ${v.moderate} moderadas, ${v.low} baixas.`));
  }
  return ["### Código e segurança", ...out];
}

// ---------- Execução ----------
const day = new Intl.DateTimeFormat("pt-PT", { dateStyle: "full", timeStyle: "short", timeZone: "Africa/Maputo" }).format(new Date());

if (!SUPABASE_URL || !KEY) {
  sections.push(["### Base de dados", bad("Faltam os segredos SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no repositório.")]);
} else {
  for (const check of [checkOrders, checkEbooks]) {
    try { sections.push(await check()); }
    catch (e) { sections.push([`### ${check === checkOrders ? "Encomendas" : "eBooks e PDFs"}`, bad(`Falha ao verificar: ${e.message}`)]); }
  }
}
sections.unshift(await checkSite());
sections.push(checkCode());

const report = [
  `## ${alert ? "⚠️ Há pontos que precisam de atenção" : "✅ Está tudo bem"}`,
  `Verificação de ${day} (hora de Maputo).`,
  "",
  ...sections.map((s) => s.join("\n")).join("\n\n").split("\n"),
  "",
  "Painel: /admin · Esta verificação corre todos os dias às 06:00.",
].join("\n");

writeFileSync("relatorio.md", report);
console.log(report);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `status=${alert ? "alerta" : "ok"}\n`);
