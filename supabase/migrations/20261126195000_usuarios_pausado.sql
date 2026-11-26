-- Funcionário pausado: some da equipe e não acessa o painel
alter table public.usuarios
  add column if not exists pausado boolean not null default false;

create index if not exists usuarios_barbearia_pausado_idx
  on public.usuarios (barbearia_id, pausado);
