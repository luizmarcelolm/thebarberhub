-- Agendamentos: leitura restrita no banco
--
-- Antes: qualquer membro da barbearia lia TODOS os agendamentos (inclui nome e
-- telefone dos clientes dos colegas) pela API; só a tela escondia.
-- Agora:
--   funcionário  -> só os próprios agendamentos (membro_id = auth.uid())
--   admin        -> todos da própria barbearia
--   super admin  -> todos
-- Continua exigindo plano ativo (barbearia_ativa) para admin e funcionário.
--
-- Compatível com o app: funcionário só consulta a própria agenda
-- (listarAgendamentosMembro); a leitura da barbearia inteira é usada só pelo
-- dashboard do admin e pelo faturamento do super admin.

drop policy if exists agendamentos_select on public.agendamentos;
create policy agendamentos_select on public.agendamentos
for select to authenticated
using (
  public.sou_super_admin()
  or (
    barbearia_id = public.minha_barbearia_id()
    and public.barbearia_ativa(barbearia_id)
    and (public.meu_papel() = 'admin' or membro_id = auth.uid())
  )
);
