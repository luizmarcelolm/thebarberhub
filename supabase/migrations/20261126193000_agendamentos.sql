-- Agenda por profissional (membro)

do $$ begin
  create type public.status_agendamento as enum ('pendente', 'concluido', 'cancelado');
exception when duplicate_object then null;
end $$;

create table if not exists public.agendamentos (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias (id) on delete cascade,
  membro_id uuid not null references public.usuarios (id) on delete cascade,
  cliente_nome text not null,
  cliente_telefone text,
  data_hora timestamptz not null,
  servico_id uuid references public.servicos (id) on delete set null,
  servico_nome text,
  status public.status_agendamento not null default 'pendente',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index if not exists agendamentos_membro_data_idx
  on public.agendamentos (membro_id, data_hora);

create index if not exists agendamentos_barbearia_data_idx
  on public.agendamentos (barbearia_id, data_hora);

drop trigger if exists agendamentos_set_atualizado_em on public.agendamentos;
create trigger agendamentos_set_atualizado_em
before update on public.agendamentos
for each row execute function public.set_atualizado_em();

alter table public.agendamentos enable row level security;

-- Mesma barbearia (ou super admin) pode ler
drop policy if exists agendamentos_select on public.agendamentos;
create policy agendamentos_select on public.agendamentos
for select to authenticated
using (
  public.sou_super_admin()
  or barbearia_id = public.minha_barbearia_id()
);

-- Admin da barbearia ou o próprio membro
drop policy if exists agendamentos_insert on public.agendamentos;
create policy agendamentos_insert on public.agendamentos
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (
      public.meu_papel() = 'admin'
      or membro_id = auth.uid()
    )
  )
);

drop policy if exists agendamentos_update on public.agendamentos;
create policy agendamentos_update on public.agendamentos
for update to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (
      public.meu_papel() = 'admin'
      or membro_id = auth.uid()
    )
  )
)
with check (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (
      public.meu_papel() = 'admin'
      or membro_id = auth.uid()
    )
  )
);

drop policy if exists agendamentos_delete on public.agendamentos;
create policy agendamentos_delete on public.agendamentos
for delete to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (
      public.meu_papel() = 'admin'
      or membro_id = auth.uid()
    )
  )
);
