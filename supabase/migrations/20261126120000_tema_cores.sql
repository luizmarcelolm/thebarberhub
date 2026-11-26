-- Cores personalizadas da barbearia

alter table public.barbearias
  add column if not exists tema_cores jsonb null;

alter table public.barbearias
  drop constraint if exists barbearias_tema_marca_check;

alter table public.barbearias
  add constraint barbearias_tema_marca_check
  check (
    tema_marca in (
      'classico',
      'navalha',
      'couro',
      'noite',
      'limpo',
      'madeira',
      'carbono',
      'areia',
      'indigo',
      'personalizado'
    )
  );
