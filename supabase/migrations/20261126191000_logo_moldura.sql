-- Moldura clara atrás da logo (0 = desligada, 100 = opaca)
alter table public.barbearias
  add column if not exists logo_moldura integer not null default 0
    check (logo_moldura >= 0 and logo_moldura <= 100);
