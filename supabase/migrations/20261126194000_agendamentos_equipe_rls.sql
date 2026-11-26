-- Qualquer membro autenticado da barbearia pode gerir agendas da equipe

drop policy if exists agendamentos_insert on public.agendamentos;
create policy agendamentos_insert on public.agendamentos
for insert to authenticated
with check (
  public.sou_super_admin()
  or barbearia_id = public.minha_barbearia_id()
);

drop policy if exists agendamentos_update on public.agendamentos;
create policy agendamentos_update on public.agendamentos
for update to authenticated
using (
  public.sou_super_admin()
  or barbearia_id = public.minha_barbearia_id()
)
with check (
  public.sou_super_admin()
  or barbearia_id = public.minha_barbearia_id()
);

drop policy if exists agendamentos_delete on public.agendamentos;
create policy agendamentos_delete on public.agendamentos
for delete to authenticated
using (
  public.sou_super_admin()
  or barbearia_id = public.minha_barbearia_id()
);
