-- Slug público do membro: /m/{slug-barbearia}/{slug-membro}

alter table public.usuarios
  add column if not exists slug text;

-- Backfill temporário (o app regenera nome amigável no próximo save / onboarding)
update public.usuarios
set slug = 'm-' || substr(replace(id::text, '-', ''), 1, 10)
where barbearia_id is not null
  and (slug is null or slug = '');

create unique index if not exists usuarios_barbearia_slug_uidx
  on public.usuarios (barbearia_id, slug)
  where barbearia_id is not null and slug is not null;
