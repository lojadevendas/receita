"use client";
import * as THREE from "three";

type CoverOpts = { title: string; subtitle?: string | null; color: string; label?: string };

function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

const GOLD = "#E8C887";

/** Desenha a capa num canvas. É a mesma linguagem visual do componente CoverArt. */
export function makeCoverTexture({ title, subtitle, color, label = "ChefBook" }: CoverOpts) {
  const W = 512, H = 716;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;

  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, shade(color, 0.06));
  g.addColorStop(1, shade(color, -0.18));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // lombada escurecida
  const sg = ctx.createLinearGradient(0, 0, 40, 0);
  sg.addColorStop(0, "rgba(0,0,0,.35)");
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, 40, H);

  // moldura dourada
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  // prato com vapor
  const cx = W / 2, cy = 250;
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.lineWidth = 3;
  for (const dx of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - 100);
    ctx.bezierCurveTo(cx + dx - 14, cy - 120, cx + dx + 14, cy - 135, cx + dx, cy - 158);
    ctx.stroke();
  }

  ctx.fillStyle = GOLD;
  ctx.textAlign = "center";
  ctx.font = "500 22px Figtree, sans-serif";
  ctx.fillText(label, cx, 92);

  ctx.font = "56px Gloock, Georgia, serif";
  const lines = wrap(ctx, title, W - 130);
  lines.forEach((l, i) => ctx.fillText(l, cx, 420 + i * 62));

  if (subtitle) {
    ctx.fillStyle = "rgba(251,245,233,.85)";
    ctx.font = "20px Figtree, sans-serif";
    wrap(ctx, subtitle, W - 150).slice(0, 2).forEach((l, i) => ctx.fillText(l, cx, 420 + lines.length * 62 + 20 + i * 28));
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Primeira página interior, visível quando o livro abre. */
export function makePageTexture(title = "Matapa de amendoim") {
  const W = 512, H = 716;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = "#FBF5E9";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#6B3E26";
  ctx.font = "38px Gloock, Georgia, serif";
  ctx.fillText(title, 48, 96);
  ctx.fillStyle = "#E8731C";
  ctx.fillRect(48, 118, 64, 4);
  ctx.fillStyle = "#6B3E26";
  ctx.font = "600 20px Figtree, sans-serif";
  ctx.fillText("Ingredientes", 48, 176);
  ctx.font = "18px Figtree, sans-serif";
  // Receita 02 do eBook "10 Receitas Africanas".
  ["500 g de folhas de mandioca", "200 ml de leite de coco", "150 g de amendoim moído", "1 cebola", "2 dentes de alho", "Sal a gosto"].forEach((t, i) =>
    ctx.fillText(`•  ${t}`, 48, 214 + i * 32),
  );
  ctx.font = "600 20px Figtree, sans-serif";
  ctx.fillText("Preparação", 48, 434);
  ctx.fillStyle = "rgba(107,62,38,.35)";
  for (let i = 0; i < 7; i++) ctx.fillRect(48, 462 + i * 30, i === 6 ? 220 : W - 96, 8);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
