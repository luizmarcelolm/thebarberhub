-- Redes sociais dedicadas (opcionais)
alter table public.barbearias
  add column if not exists tiktok text null,
  add column if not exists youtube text null;
