-- 1. Convites: somente admin / super admin / quem criou enxerga e gerencia
-- 2. Bloqueio por falta de pagamento também no banco (agendamentos, servicos,
--    convites e edição da barbearia)
--
-- Regra de pagamento (igual a src/lib/pagamento.ts):
--   ok       : até o fim do dia de pago_ate
--   alerta   : nas 24h seguintes (ainda usa)
--   bloqueado: depois disso, ou pago_ate nulo
-- Fuso usado no banco: America/Sao_Paulo.
-- Super admin nunca é bloqueado. Service role (auth.uid() nulo) ignora RLS.

-- ---------------------------------------------------------------------------
-- Helper: barbearia com plano em dia (ou no período de alerta)
-- ---------------------------------------------------------------------------
create or replace function public.barbearia_ativa(bid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select b.pago_ate is not null
        and now() < ((b.pago_ate + 2)::timestamp at time zone 'America/Sao_Paulo')
      from public.barbearias b
      where b.id = bid
    ),
    false
  );
$$;

-- ---------------------------------------------------------------------------
-- 1. CONVITES
-- ---------------------------------------------------------------------------
-- O app nunca atualiza convites pelo cliente do usuário (só insert/delete;
-- o resto usa service role). Remove UPDATE para impedir forjar papel/permissão.
drop policy if exists convites_update on public.convites;

drop policy if exists convites_select on public.convites;
create policy convites_select on public.convites
for select to authenticated
using (
  public.sou_super_admin()
  or convidado_por = auth.uid()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
  )
);

drop policy if exists convites_insert on public.convites;
create policy convites_insert on public.convites
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
    and papel = 'funcionario'
    and public.barbearia_ativa(barbearia_id)
  )
);

-- convites_delete (admin da barbearia / quem criou / super admin) permanece.

-- ---------------------------------------------------------------------------
-- 2. BLOQUEIO POR PAGAMENTO
-- ---------------------------------------------------------------------------

-- barbearias: admin só edita com plano ativo (super admin sempre)
drop policy if exists barbearias_update on public.barbearias;
create policy barbearias_update on public.barbearias
for update to authenticated
using (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and id = public.minha_barbearia_id()
    and public.barbearia_ativa(id)
  )
)
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and id = public.minha_barbearia_id()
    and public.barbearia_ativa(id)
  )
);

-- servicos
drop policy if exists servicos_select on public.servicos;
create policy servicos_select on public.servicos
for select to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
  )
);

drop policy if exists servicos_insert on public.servicos;
create policy servicos_insert on public.servicos
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
  )
);

drop policy if exists servicos_update on public.servicos;
create policy servicos_update on public.servicos
for update to authenticated
using (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
  )
)
with check (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
  )
);

drop policy if exists servicos_delete on public.servicos;
create policy servicos_delete on public.servicos
for delete to authenticated
using (
  public.sou_super_admin()
  or (
    public.meu_papel() = 'admin'
    and barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
  )
);

-- agendamentos
drop policy if exists agendamentos_select on public.agendamentos;
create policy agendamentos_select on public.agendamentos
for select to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
  )
);

drop policy if exists agendamentos_insert on public.agendamentos;
create policy agendamentos_insert on public.agendamentos
for insert to authenticated
with check (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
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
    and public.barbearia_ativa(barbearia_id)
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
)
with check (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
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
    and public.barbearia_ativa(barbearia_id)
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
);
