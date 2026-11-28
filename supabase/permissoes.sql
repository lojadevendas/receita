-- =========================================================
-- Correção para bases criadas com uma versão antiga do schema.sql.
-- Executar uma vez no SQL Editor do Supabase. Pode repetir-se sem problema.
-- =========================================================

-- Permissões de acesso às tabelas (o RLS continua a decidir que linhas cada um vê).
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.ebooks, public.reviews to anon;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Um código de transação (M-Pesa / e-Mola) só pode pagar uma encomenda.
create unique index if not exists orders_txid_unique on public.orders(provider_transaction_id)
  where provider_transaction_id is not null;
