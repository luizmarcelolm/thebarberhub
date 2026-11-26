-- Serviços da barbearia: cortes e venda de produtos (CRUD só admin)

do $$ begin
  create type public.categoria_servico as enum ('cortes', 'produtos');
exception when duplicate_object then null;
end $$;

create table if not exists public.servicos (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias (id) on delete cascade,
  categoria public.categoria_servico not null,
  nome text not null,
  preco numeric(10, 2) not null check (preco >= 0),
  ordem integer not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists servicos_barbearia_id_idx
  on public.servicos (barbearia_id);

create index if not exists servicos_barbearia_categoria_ordem_idx
  on public.servicos (barbearia_id, categoria, ordem);

drop trigger if exists servicos_set_atualizado_em on public.servicos;
create trigger servicos_set_atualizado_em
before update on public.servicos
for each row execute function public.set_atualizado_em();

alter table public.servicos enable row level security;

-- Equipe da mesma barbearia (e super admin) pode ler
drop policy if exists servicos_select on public.servicos;
create policy servicos_select on public.servicos
for select to authenticated
using (
  public.sou_super_admin()
  or barbearia_id = public.minha_barbearia_id()
);

-- Só admin da barbearia (ou super admin) altera
drop policy if exists servicos_insert on public.servicos;
create policy servicos_insert on public.servicos
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
);

drop policy if exists servicos_update on public.servicos;
create policy servicos_update on public.servicos
for update to authenticated
using (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
)
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
);

drop policy if exists servicos_delete on public.servicos;
create policy servicos_delete on public.servicos
for delete to authenticated
using (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
);
