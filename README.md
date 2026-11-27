# The Barber Hub

SaaS multi-tenant para barbearias: gestão da loja, equipe, agenda, serviços/produtos, identidade visual e páginas públicas — com isolamento de dados por barbearia e painel da plataforma.

**Repositório:** [github.com/luizmarcelolm/thebarberhub](https://github.com/luizmarcelolm/thebarberhub)

---

## Sobre o projeto

O **The Barber Hub** é uma plataforma onde o dono do produto (super admin) convida barbearias, controla o plano e acompanha faturamento. Cada barbearia tem seu próprio painel: admin configura a loja e a equipe; funcionários usam agenda e dashboard de atendimentos. Clientes acessam links públicos da barbearia e do profissional.

Foco do produto:

- Multi-tenant com **RLS** no Supabase
- Onboarding por **convite (link único)**
- Liberação de acesso por **plano (`pago_ate`)**
- Experiência visual customizável (temas, fundo, logo)

---

## Papéis

| Papel | Responsabilidade |
|--------|------------------|
| **Super admin** | Plataforma: convites, planos, suporte à loja, faturamento da plataforma e das barbearias |
| **Admin** | Dono da barbearia: equipe, serviços, tema, agenda, dashboard de faturamento da loja |
| **Funcionário** | Agenda (com/sem agendamento), perfil, dashboard pessoal, link público |

---

## Principais funcionalidades

### Plataforma (super admin)
- Convites de admin para criar nova barbearia
- Gestão de planos (pago até, status Ok / Vencido / Pausado)
- Detalhe da barbearia com histórico de pagamento e equipe
- Faturamento: receita da plataforma (mensalidades) e receita das barbearias (agendamentos)
- Seleção de barbearia para operar/suporte

### Painel da barbearia
- Home com abas: Sobre, Serviços, Produtos, Equipe
- Cadastro de cortes e produtos (com imagem)
- Equipe: permissões, pausar/excluir, link público, agenda
- Agenda com status (pendente / concluído / cancelado) e atendimento avulso
- Dashboard com filtros de período, cards e gráfico
- Temas de marca, fundo do painel e logo com moldura
- Configurações da loja e do administrador

### Páginas públicas
- `/b/{slug}` — página da barbearia
- `/m/{barbearia}/{membro}` — página do profissional (WhatsApp, serviços e produtos)

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| Frontend | **Next.js 15** (App Router), **React 19**, **TypeScript** |
| Estilo | **Tailwind CSS**, temas CSS variables |
| Backend / Auth / DB | **Supabase** (Postgres, Auth, Storage, **RLS**) |
| Upload | Supabase Storage + crop no frontend |
| Deploy | Vercel (recomendado) |

---

## Arquitetura (resumo)

```
Cliente (público / painel)
        │
        ▼
   Next.js App Router
        │
        ├─ Auth + cookies (SSR)
        ├─ Server Actions
        └─ Supabase Client / Admin
                │
                ▼
         Postgres + RLS
         (isolamento por barbearia_id)
```

- Dados sempre atrelados à `barbearia_id`
- Políticas RLS por papel (`super_admin`, `admin`, `funcionario`)
- Links públicos leem dados com regras seguras (service role só no servidor quando necessário)

---

## Como rodar localmente

### Pré-requisitos
- Node.js 20+
- Conta e projeto no [Supabase](https://supabase.com)

### 1. Clone e dependências

```bash
git clone https://github.com/luizmarcelolm/thebarberhub.git
cd thebarberhub
npm install
```

### 2. Variáveis de ambiente

Crie `.env.local` na raiz:

```env
NEXT_PUBLIC_SUPABASE_URL=sua_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Nunca versionar `.env.local` nem a service role no frontend.

### 3. Banco

Aplique as migrations em `supabase/migrations/` no SQL Editor do Supabase (na ordem dos arquivos).

### 4. App

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

---

## Scripts

```bash
npm run dev      # desenvolvimento
npm run build    # build de produção
npm run start    # sobe o build
npm run lint     # ESLint
```

---

## Estrutura (visão geral)

```
src/
  app/                 # rotas (site, painel, páginas públicas, convite)
  components/          # UI do painel, dashboard, agenda, convites, etc.
  lib/                 # auth, supabase, domínio (equipe, agendamentos, temas…)
supabase/
  migrations/          # SQL (schema, RLS, features)
public/brand/          # identidade visual
docs/escopo.md         # escopo do produto
```

---

## Destaques técnicos (portfólio)

- **Multi-tenant real** com RLS (não só filtro no app)
- **Onboarding por convite** (admin e funcionário)
- **Controle de plano** com bloqueio/alerta e histórico
- **Dashboards** com filtros de período e gráficos
- **White-label leve**: temas, fundo e logo por barbearia
- **Links públicos** para marketing e WhatsApp da equipe

---

## Status

Projeto em evolução ativa — base de produto SaaS para barbearias, com painel da plataforma e operação da loja.

---

## Autor

**Luiz Marcelo**  
GitHub: [luizmarcelolm](https://github.com/luizmarcelolm)

---

## Licença

Projeto privado / demonstração de portfólio. Todos os direitos reservados, salvo indicação contrária no repositório.
