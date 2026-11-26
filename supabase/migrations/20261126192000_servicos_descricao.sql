-- Descrição opcional (principalmente produtos)
alter table public.servicos
  add column if not exists descricao text null;
