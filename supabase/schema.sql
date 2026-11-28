-- =========================================================
-- ChefBook — esquema da base de dados (Supabase / Postgres)
-- Executar no SQL Editor do Supabase, por esta ordem:
--   1. schema.sql  (este ficheiro)
--   2. seed.sql    (catálogo inicial, opcional)
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------- Perfis e papéis ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- eBooks ----------
create table if not exists public.ebooks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  short_description text not null default '',
  description text not null default '',
  category text not null,
  price_mt integer not null check (price_mt >= 0),
  recipes_count integer not null default 0,
  pages integer not null default 0,
  contents text[] not null default '{}',
  benefits text[] not null default '{}',
  cover_url text,
  cover_color text not null default '#E8731C',
  pdf_path text,             -- caminho no bucket privado "ebooks-pdf"
  is_published boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ebooks_category_idx on public.ebooks(category);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists ebooks_touch on public.ebooks;
create trigger ebooks_touch before update on public.ebooks
  for each row execute function public.touch_updated_at();

-- ---------- Clientes ----------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- Encomendas ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,           -- referência curta enviada ao gateway
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  email text not null,
  phone text not null,
  total_mt integer not null check (total_mt >= 0),
  status text not null default 'pending'
    check (status in ('pending','paid','failed','cancelled','refunded')),
  payment_method text not null check (payment_method in ('mpesa','emola')),
  provider_transaction_id text,
  provider_response jsonb,
  access_token text not null,               -- dá acesso à página de download sem login
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_idx on public.orders(created_at desc);
-- Um código de transação (M-Pesa / e-Mola) só pode pagar uma encomenda.
create unique index if not exists orders_txid_unique on public.orders(provider_transaction_id)
  where provider_transaction_id is not null;

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  ebook_id uuid references public.ebooks(id) on delete set null,
  title text not null,
  price_mt integer not null
);

-- ---------- Depoimentos (apenas de compradores verificados) ----------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  ebook_id uuid references public.ebooks(id) on delete cascade,
  name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (order_id, ebook_id)
);

-- ---------- Contactos e newsletter ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- =========================================================
-- Permissões de acesso às tabelas
-- Os projetos Supabase recentes não as dão automaticamente a tabelas
-- criadas por SQL. Quem vê cada linha continua a ser decidido pelo RLS abaixo.
-- =========================================================
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.ebooks, public.reviews to anon;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- =========================================================
-- Row Level Security
-- As escritas públicas (encomendas, contactos, newsletter, depoimentos)
-- passam pelas rotas /api do servidor com a service role key,
-- que valida os dados antes de gravar.
-- =========================================================
alter table public.profiles enable row level security;
alter table public.ebooks enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

drop policy if exists "perfil próprio" on public.profiles;
create policy "perfil próprio" on public.profiles for select using (id = auth.uid() or public.is_admin());

drop policy if exists "ebooks publicados" on public.ebooks;
create policy "ebooks publicados" on public.ebooks for select using (is_published or public.is_admin());
drop policy if exists "admin gere ebooks" on public.ebooks;
create policy "admin gere ebooks" on public.ebooks for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin clientes" on public.customers;
create policy "admin clientes" on public.customers for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin encomendas" on public.orders;
create policy "admin encomendas" on public.orders for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin itens" on public.order_items;
create policy "admin itens" on public.order_items for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "depoimentos aprovados" on public.reviews;
create policy "depoimentos aprovados" on public.reviews for select using (approved or public.is_admin());
drop policy if exists "admin depoimentos" on public.reviews;
create policy "admin depoimentos" on public.reviews for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin mensagens" on public.contact_messages;
create policy "admin mensagens" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin newsletter" on public.newsletter_subscribers;
create policy "admin newsletter" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());

-- =========================================================
-- Storage
--   covers      → público (capas)
--   ebooks-pdf  → privado (PDFs, só por URL assinado após pagamento)
-- =========================================================
insert into storage.buckets (id, name, public) values ('covers','covers', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('ebooks-pdf','ebooks-pdf', false)
  on conflict (id) do nothing;

drop policy if exists "capas públicas" on storage.objects;
create policy "capas públicas" on storage.objects for select using (bucket_id = 'covers');

drop policy if exists "admin envia ficheiros" on storage.objects;
create policy "admin envia ficheiros" on storage.objects for insert
  with check (bucket_id in ('covers','ebooks-pdf') and public.is_admin());

drop policy if exists "admin atualiza ficheiros" on storage.objects;
create policy "admin atualiza ficheiros" on storage.objects for update
  using (bucket_id in ('covers','ebooks-pdf') and public.is_admin());

drop policy if exists "admin apaga ficheiros" on storage.objects;
create policy "admin apaga ficheiros" on storage.objects for delete
  using (bucket_id in ('covers','ebooks-pdf') and public.is_admin());

drop policy if exists "admin lê pdfs" on storage.objects;
create policy "admin lê pdfs" on storage.objects for select
  using (bucket_id = 'ebooks-pdf' and public.is_admin());

-- =========================================================
-- Tornar um utilizador administrador (depois de criar a conta):
--   update public.profiles set role = 'admin' where email = 'o-seu-email@exemplo.com';
-- =========================================================
