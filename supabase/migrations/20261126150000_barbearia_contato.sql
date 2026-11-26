-- Endereço e redes sociais (todos opcionais)
alter table public.barbearias
  add column if not exists endereco_rua text null,
  add column if not exists endereco_bairro text null,
  add column if not exists endereco_cidade text null,
  add column if not exists email text null,
  add column if not exists instagram text null,
  add column if not exists facebook text null,
  add column if not exists outras_redes text null;
