-- Imagem opcional nos serviços/produtos
alter table public.servicos
  add column if not exists imagem_url text null;
