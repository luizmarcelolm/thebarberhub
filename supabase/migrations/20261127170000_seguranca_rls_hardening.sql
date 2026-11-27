-- Hardening de segurança (RLS / storage)
-- Aplicar no SQL Editor do Supabase ou via `supabase db push`.
--
-- Corrige:
--  1. usuarios: usuário comum não pode mudar papel / barbearia_id / pode_ver_todos / pausado
--  2. barbearias: admin não pode mudar pago_ate / mensalidade / slug
--  3. usuarios INSERT: só super admin (cadastro usa service role)
--  4. storage uploads: escrita só via service role; limite de tamanho e tipo
--  5. agendamentos: escrita só pelo dono da agenda, admin da barbearia ou super admin
--
-- Chamadas com service role (auth.uid() nulo) e o SQL Editor não são afetadas.

-- ---------------------------------------------------------------------------
-- 1. Guarda de colunas sensíveis em usuarios
-- ---------------------------------------------------------------------------
create or replace function public.usuarios_guard_colunas()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- service role / SQL Editor: sem usuário autenticado
  if auth.uid() is null then
    return new;
  end if;

  if public.sou_super_admin() then
    return new;
  end if;

  if new.papel is distinct from old.papel
     or new.barbearia_id is distinct from old.barbearia_id then
    raise exception 'Alteração de papel ou barbearia não permitida'
      using errcode = '42501';
  end if;

  if new.pode_ver_todos is distinct from old.pode_ver_todos
     or new.pausado is distinct from old.pausado then
    -- só admin da mesma barbearia, e só sobre funcionário (nunca sobre si)
    if not (
      public.meu_papel() = 'admin'
      and old.id <> auth.uid()
      and old.barbearia_id = public.minha_barbearia_id()
      and old.papel = 'funcionario'
    ) then
      raise exception 'Alteração de permissões não permitida'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists usuarios_guard_colunas on public.usuarios;
create trigger usuarios_guard_colunas
before update on public.usuarios
for each row execute function public.usuarios_guard_colunas();

-- ---------------------------------------------------------------------------
-- 2. Guarda de colunas de plano em barbearias
-- ---------------------------------------------------------------------------
create or replace function public.barbearias_guard_colunas()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if public.sou_super_admin() then
    return new;
  end if;

  if new.pago_ate is distinct from old.pago_ate
     or new.mensalidade is distinct from old.mensalidade
     or new.slug is distinct from old.slug then
    raise exception 'Apenas o super admin altera plano e slug'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists barbearias_guard_colunas on public.barbearias;
create trigger barbearias_guard_colunas
before update on public.barbearias
for each row execute function public.barbearias_guard_colunas();

-- ---------------------------------------------------------------------------
-- 3. usuarios INSERT: somente super admin
-- ---------------------------------------------------------------------------
drop policy if exists usuarios_insert on public.usuarios;
create policy usuarios_insert on public.usuarios
for insert to authenticated
with check (public.sou_super_admin());

-- ---------------------------------------------------------------------------
-- 4. Storage: leitura pública; escrita apenas via service role (bypass de RLS)
-- ---------------------------------------------------------------------------
drop policy if exists uploads_auth_insert on storage.objects;
drop policy if exists uploads_auth_update on storage.objects;

update storage.buckets
set
  file_size_limit = 8 * 1024 * 1024,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
where id = 'uploads';

-- ---------------------------------------------------------------------------
-- 5. agendamentos: escrita restrita (SELECT permanece como está)
-- ---------------------------------------------------------------------------
drop policy if exists agendamentos_insert on public.agendamentos;
create policy agendamentos_insert on public.agendamentos
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
);

drop policy if exists agendamentos_update on public.agendamentos;
create policy agendamentos_update on public.agendamentos
for update to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
)
with check (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
);

drop policy if exists agendamentos_delete on public.agendamentos;
create policy agendamentos_delete on public.agendamentos
for delete to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
);
