-- Bucket público para logos/fotos (etapa 4)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;

-- Leitura pública dos arquivos
drop policy if exists uploads_public_read on storage.objects;
create policy uploads_public_read
on storage.objects for select
to public
using (bucket_id = 'uploads');

-- Upload autenticado (e service role via bypass)
drop policy if exists uploads_auth_insert on storage.objects;
create policy uploads_auth_insert
on storage.objects for insert
to authenticated
with check (bucket_id = 'uploads');

drop policy if exists uploads_auth_update on storage.objects;
create policy uploads_auth_update
on storage.objects for update
to authenticated
using (bucket_id = 'uploads')
with check (bucket_id = 'uploads');
