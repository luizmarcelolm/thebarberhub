-- Número do endereço (opcional)
alter table public.barbearias
  add column if not exists endereco_numero text null;
