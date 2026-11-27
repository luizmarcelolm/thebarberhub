-- Histórico de pagamentos + mensalidade da plataforma

create table if not exists public.barbearias_pagamentos (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias (id) on delete cascade,
  pago_ate_anterior date,
  pago_ate_novo date not null,
  valor numeric(10, 2),
  criado_por uuid references public.usuarios (id) on delete set null,
  criado_em timestamptz not null default now()
);

create index if not exists barbearias_pagamentos_barbearia_idx
  on public.barbearias_pagamentos (barbearia_id, criado_em desc);

alter table public.barbearias_pagamentos enable row level security;

drop policy if exists barbearias_pagamentos_select on public.barbearias_pagamentos;
create policy barbearias_pagamentos_select on public.barbearias_pagamentos
for select to authenticated
using (public.sou_super_admin());

drop policy if exists barbearias_pagamentos_insert on public.barbearias_pagamentos;
create policy barbearias_pagamentos_insert on public.barbearias_pagamentos
for insert to authenticated
with check (public.sou_super_admin());

alter table public.barbearias
  add column if not exists mensalidade numeric(10, 2) not null default 99.90;

alter table public.barbearias_pagamentos
  add column if not exists valor numeric(10, 2);

comment on column public.barbearias.mensalidade is
  'Valor mensal cobrado pela plataforma nesta barbearia.';

comment on column public.barbearias_pagamentos.valor is
  'Valor atribuído à renovação/extensão do plano (mensalidade × meses).';
