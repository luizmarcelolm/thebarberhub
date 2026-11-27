-- Seed de exemplo: histórico de mensalidade para as 3 primeiras barbearias
-- Rode no SQL Editor do Supabase

with alvo as (
  select
    id,
    nome,
    coalesce(mensalidade, 99.90) as mensalidade,
    row_number() over (order by nome) as rn
  from public.barbearias
  order by nome
  limit 3
),
meses as (
  -- últimos 4 meses (ajuste se quiser)
  select 0 as offset_mes union all
  select 1 union all
  select 2 union all
  select 3
),
linhas as (
  select
    a.id as barbearia_id,
    a.mensalidade as valor,
    -- pago_ate anterior: fim do mês anterior ao pagamento
    (
      date_trunc('month', now()) - (m.offset_mes || ' months')::interval
      - interval '1 day'
    )::date as pago_ate_anterior,
    -- pago_ate novo: fim do mês do pagamento
    (
      date_trunc('month', now())
      + interval '1 month'
      - (m.offset_mes || ' months')::interval
      - interval '1 day'
    )::date as pago_ate_novo,
    -- criado_em no meio do mês correspondente
    (
      date_trunc('month', now())
      - (m.offset_mes || ' months')::interval
      + interval '10 days'
    ) as criado_em
  from alvo a
  cross join meses m
)
insert into public.barbearias_pagamentos (
  barbearia_id,
  pago_ate_anterior,
  pago_ate_novo,
  valor,
  criado_em
)
select
  barbearia_id,
  pago_ate_anterior,
  pago_ate_novo,
  valor,
  criado_em
from linhas;

-- Atualiza pago_ate das 3 barbearias para o fim do mês atual
update public.barbearias b
set pago_ate = (date_trunc('month', now()) + interval '1 month' - interval '1 day')::date
where b.id in (
  select id
  from public.barbearias
  order by nome
  limit 3
);

-- Conferência
select
  b.nome,
  b.mensalidade,
  b.pago_ate,
  p.pago_ate_anterior,
  p.pago_ate_novo,
  p.valor,
  p.criado_em
from public.barbearias_pagamentos p
join public.barbearias b on b.id = p.barbearia_id
order by b.nome, p.criado_em desc;
