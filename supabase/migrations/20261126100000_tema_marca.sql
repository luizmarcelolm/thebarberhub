-- Identidade visual da barbearia (substitui light/dark do usuário no painel)

alter table public.barbearias
  add column if not exists tema_marca text not null default 'classico';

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
      'indigo'
    )
  );
