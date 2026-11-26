-- Fundo do painel: preset id ou URL customizada
alter table public.barbearias
  add column if not exists fundo_painel text null;
