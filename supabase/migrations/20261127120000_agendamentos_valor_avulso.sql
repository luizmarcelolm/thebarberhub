-- Valor cobrado e atendimento sem agendamento (walk-in)

alter table public.agendamentos
  add column if not exists valor numeric(10, 2) check (valor is null or valor >= 0);

alter table public.agendamentos
  add column if not exists sem_agendamento boolean not null default false;
