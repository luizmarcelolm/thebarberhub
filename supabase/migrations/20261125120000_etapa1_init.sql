-- Etapa 1: tabelas base + RLS (isolamento multi-tenant)
-- Aplicar no SQL Editor do Supabase (Dashboard → SQL → New query → colar e Run)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

do $$ begin
  create type public.papel_usuario as enum ('super_admin', 'admin', 'funcionario');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.tema_usuario as enum ('light', 'dark');
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table if not exists public.barbearias (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  nome_responsavel text not null,
  slug text not null unique,
  logo_url text,
  foto_url text,
  sobre text,
  whatsapp text,
  pago_ate date,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table if not exists public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  barbearia_id uuid references public.barbearias (id) on delete cascade,
  papel public.papel_usuario not null,
  nome text not null,
  telefone text,
  idade integer,
  resumo text,
  foto_url text,
  tema public.tema_usuario not null default 'light',
  pode_ver_todos boolean not null default false,
  aparece_na_equipe boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint usuarios_super_admin_sem_barbearia check (
    (papel = 'super_admin' and barbearia_id is null)
    or (papel <> 'super_admin' and barbearia_id is not null)
  )
);

create table if not exists public.convites (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  barbearia_id uuid references public.barbearias (id) on delete cascade,
  papel public.papel_usuario not null,
  convidado_por uuid not null references public.usuarios (id) on delete cascade,
  pode_ver_todos boolean not null default false,
  expira_em timestamptz not null,
  usado_em timestamptz,
  criado_em timestamptz not null default now(),
  constraint convites_papel_permitido check (papel in ('admin', 'funcionario'))
);

create index if not exists usuarios_barbearia_id_idx on public.usuarios (barbearia_id);
create index if not exists convites_barbearia_id_idx on public.convites (barbearia_id);
create index if not exists convites_token_idx on public.convites (token);

-- ---------------------------------------------------------------------------
-- atualizado_em
-- ---------------------------------------------------------------------------

create or replace function public.set_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists barbearias_set_atualizado_em on public.barbearias;
create trigger barbearias_set_atualizado_em
before update on public.barbearias
for each row execute function public.set_atualizado_em();

drop trigger if exists usuarios_set_atualizado_em on public.usuarios;
create trigger usuarios_set_atualizado_em
before update on public.usuarios
for each row execute function public.set_atualizado_em();

-- ---------------------------------------------------------------------------
-- Helpers RLS (security definer — evita recursão nas policies)
-- ---------------------------------------------------------------------------

create or replace function public.meu_papel()
returns public.papel_usuario
language sql
stable
security definer
set search_path = public
as $$
  select papel from public.usuarios where id = auth.uid();
$$;

create or replace function public.minha_barbearia_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select barbearia_id from public.usuarios where id = auth.uid();
$$;

create or replace function public.sou_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.usuarios
    where id = auth.uid() and papel = 'super_admin'
  );
$$;

create or replace function public.posso_ver_todos_equipe()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select pode_ver_todos from public.usuarios where id = auth.uid()),
    false
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.barbearias enable row level security;
alter table public.usuarios enable row level security;
alter table public.convites enable row level security;

-- barbearias
drop policy if exists barbearias_select on public.barbearias;
create policy barbearias_select on public.barbearias
for select to authenticated
using (
  public.sou_super_admin()
  or id = public.minha_barbearia_id()
);

drop policy if exists barbearias_insert on public.barbearias;
create policy barbearias_insert on public.barbearias
for insert to authenticated
with check (public.sou_super_admin());

drop policy if exists barbearias_update on public.barbearias;
create policy barbearias_update on public.barbearias
for update to authenticated
using (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and id = public.minha_barbearia_id()
  )
)
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and id = public.minha_barbearia_id()
  )
);

-- usuarios
-- Funcionario sem pode_ver_todos: só a si.
-- Admin ou pode_ver_todos: equipe da mesma barbearia.
-- Super admin: todos.
drop policy if exists usuarios_select on public.usuarios;
create policy usuarios_select on public.usuarios
for select to authenticated
using (
  public.sou_super_admin()
  or id = auth.uid()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (
      public.meu_papel() = 'admin'
      or public.posso_ver_todos_equipe()
    )
  )
);

drop policy if exists usuarios_update on public.usuarios;
create policy usuarios_update on public.usuarios
for update to authenticated
using (
  public.sou_super_admin()
  or id = auth.uid()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
)
with check (
  public.sou_super_admin()
  or id = auth.uid()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
);

drop policy if exists usuarios_insert on public.usuarios;
create policy usuarios_insert on public.usuarios
for insert to authenticated
with check (
  public.sou_super_admin()
  or id = auth.uid()
);

-- convites
drop policy if exists convites_select on public.convites;
create policy convites_select on public.convites
for select to authenticated
using (
  public.sou_super_admin()
  or convidado_por = auth.uid()
  or barbearia_id = public.minha_barbearia_id()
);

drop policy if exists convites_insert on public.convites;
create policy convites_insert on public.convites
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
    and papel = 'funcionario'
  )
);

drop policy if exists convites_update on public.convites;
create policy convites_update on public.convites
for update to authenticated
using (
  public.sou_super_admin()
  or convidado_por = auth.uid()
  or barbearia_id = public.minha_barbearia_id()
)
with check (
  public.sou_super_admin()
  or convidado_por = auth.uid()
  or barbearia_id = public.minha_barbearia_id()
);

drop policy if exists convites_delete on public.convites;
create policy convites_delete on public.convites
for delete to authenticated
using (
  public.sou_super_admin()
  or convidado_por = auth.uid()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
);
