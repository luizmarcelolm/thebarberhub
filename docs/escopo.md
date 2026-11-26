# The Barber Hub — Escopo do projeto

Última atualização: 2026-11-25

Documento vivo: só entra o que foi definido juntos. Sem feature inventada.  
Organizado em **etapas** de construção.

---

## Objetivo

SaaS multi-tenant para barbearias.

- Super admin (dono da plataforma): acesso a todas as barbearias e dados
- Cada barbearia vê somente os próprios dados
- Pagamento do plano: combinado e feito com o super admin; depois o acesso é liberado por link

### Fluxo comercial

1. Barbearia fecha o plano mensal e faz o pagamento com o super admin
2. Super admin envia **um link de convite**
3. A partir desse link, o admin cria a identidade da barbearia e o próprio acesso
4. Admin configura a barbearia e convida funcionarios também por link

### Papéis

| Papel | Quem | Escopo |
|--------|------|--------|
| `super_admin` | Dono da plataforma (The Barber Hub) | Toda a plataforma; envia convite da barbearia. **Criado manualmente** no Auth + tabela `usuarios` (sem convite) |
| `admin` | Dono da barbearia | Só a barbearia dele; convida/gerencia equipe; define permissões |
| `funcionario` | Equipe da barbearia | Só a barbearia; vê a si + o que o admin liberar |

### Stack

| Camada | Ferramenta |
|--------|------------|
| Frontend | Next.js 15 (App Router) + TypeScript + Tailwind CSS |
| Backend / banco | Supabase (Postgres, Auth, Storage, RLS) |
| Migrations | Supabase (SQL via CLI) |
| Upload / crop de foto | Supabase Storage + crop no frontend |
| Testes | Vitest |

**Não usamos agora:** Express, Prisma.

### Variáveis de ambiente (`.env.local`)

| Variável | Uso |
|----------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave publicável — browser com RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave secreta (só servidor) — **nunca** no front |
| `NEXT_PUBLIC_APP_URL` | URL do app (links de convite e públicos) |

Arquivo `.env.local` **não** vai para o Git.

### Regras transversais (todas as etapas)

- Isolamento multi-tenant: dados sempre ligados à barbearia
- Segurança: RLS no Supabase; mínimo privilégio por papel/flag
- Todo o site **responsivo** (desktop e mobile)
- Projeto Supabase: `thebarberhub`

---

## Etapa 0 — Preparação (feita)

- [x] Projeto Supabase `thebarberhub` criado
- [x] `.env.local` configurado
- [x] `.gitignore` (env fora do Git)
- [x] Repositório GitHub: https://github.com/luizmarcelolm/thebarberhub
- [x] Este documento de escopo

---

## Etapa 1 — App base + banco

**Entrega:** Next.js no ar + 3 tabelas com RLS.

**Status:** concluída (app + migration aplicada; 3 tabelas no Supabase).

### 1.1 Criar o app

- [x] Next.js (App Router) + TypeScript + Tailwind
- [x] Ligar ao Supabase com as variáveis do `.env.local` (`src/lib/supabase/*`)

### 1.2 Tabelas (migrations SQL)

#### `barbearias`

| Coluna | Observação |
|--------|------------|
| `id` | Identificador |
| `nome` | Nome da barbearia |
| `nome_responsavel` | Nome do responsável |
| `slug` | Link público |
| `logo_url` | Logo |
| `foto_url` | Foto (opcional) |
| `sobre` | Texto sobre |
| `whatsapp` | Contato WhatsApp |
| `pago_ate` | Até quando o plano está pago |
| `tema_marca` | Identidade visual: `classico` / `navalha` / `couro` / `noite` / `limpo` / `madeira` / `carbono` / `areia` / `indigo` |
| `criado_em` | Data de criação |
| `atualizado_em` | Data da última atualização |

#### `usuarios`

Perfil ligado ao Auth (e-mail e senha no Auth).

| Coluna | Observação |
|--------|------------|
| `id` | Mesmo id do Auth |
| `barbearia_id` | Qual barbearia; vazio no `super_admin` |
| `papel` | `super_admin` / `admin` / `funcionario` |
| `nome` | Nome |
| `telefone` | Telefone |
| `idade` | Perfil (equipe) |
| `resumo` | Perfil (equipe) |
| `foto_url` | Foto |
| `slug` | Link público do membro (`/m/{barbearia}/{slug}`) |
| `tema` | legado (`light`/`dark`) — **não usado no painel** |
| `pode_ver_todos` | Flag: ver todos os cards da equipe |
| `aparece_na_equipe` | Se `true`, entra nos cards (admin que também atende) |
| `criado_em` | Criação |
| `atualizado_em` | Atualização |

#### `convites`

Serve para **admin** e **funcionario** (`papel`).

| Coluna | Observação |
|--------|------------|
| `id` | Identificador |
| `token` | Código único do link |
| `barbearia_id` | Pode começar vazio no primeiro admin |
| `papel` | `admin` ou `funcionario` |
| `convidado_por` | Quem gerou (`usuarios.id`) |
| `pode_ver_todos` | Para funcionario (opcional no convite) |
| `expira_em` | Criado + 24 horas |
| `usado_em` | Quando foi usado |
| `criado_em` | Criação |

### 1.3 Segurança

- [x] RLS nas 3 tabelas (arquivo `supabase/migrations/20261125120000_etapa1_init.sql`)
- [x] SQL aplicado no projeto Supabase (`barbearias`, `usuarios`, `convites`)
- Teste: barbearia 1 não vê dados da barbearia 2 (detalhe na etapa 8)

### Como aplicar a migration

1. Abra o Supabase → projeto **thebarberhub**
2. **SQL** → **New query**
3. Cole o conteúdo de `supabase/migrations/20261125120000_etapa1_init.sql`
4. **Run**

---

## Etapa 2 — Auth e super admin

**Entrega:** login funcionando + seu usuário master.

- Auth Supabase (e-mail + senha)
- [x] Criar `super_admin` **manualmente** no Auth + `usuarios` (sem convite, sem `barbearia_id`)
- [x] Tela de login no app (`/login`)
- [x] Painel autenticado (`/painel`) — super admin vê resumo da plataforma
- [x] Logout

**Status:** etapa 2 concluída no código.

---

## Etapa 3 — Convites

**Entrega:** gerar e validar links.

**Status:** concluída no código.

- [x] Super admin gera convite de **admin** (painel)
- [x] Admin gera convite de **funcionario** (com `pode_ver_todos`)
- [x] Link: **uso único**, **24 horas**, expirados/usados são **apagados**
- [x] Token na URL (`/convite/[token]`) com validação pública
- [x] Listar / copiar / apagar convites ativos no painel

---

## Etapa 4 — Onboarding (primeira vez)

**Entrega:** wizard após aceitar o convite.

**Status:** concluída e validada (links + preenchimento do onboarding ok).

### Admin
1. Um formulário: nome, WhatsApp, e-mail, senha + nome da barbearia, sobre, logo, foto
2. Após salvar → `/onboarding` (tema → convidar equipe opcional → confete → painel)

### Funcionario
1. Um formulário: nome, telefone, e-mail, senha, idade, resumo, foto
2. Após salvar → `/onboarding` (tema → confete → painel)

Nas próximas entradas: vai direto ao painel (sem repetir o wizard).

### Fotos (nesta etapa e nas seguintes)

- Foto de celular; modal com **zoom** e **cortar**
- Padrão dos perfis/cards: **quadrado 1:1**
- Logo também passa pelo modal de ajuste
- Upload no Supabase Storage

---

## Etapa 5 — Painel (Equipe + Configurações)

**Entrega:** menu e telas internas.

**Status:** concluída no código.

### Menu (só estes itens)

- Equipe (`/painel/equipe`)
- Configurações (`/painel/configuracoes`)
- Ícone Light/Dark no header

### Equipe

- Um **card por membro** (funcionarios + admin com `aparece_na_equipe`)
- Card: foto, nome, idade, resumo

### Permissões

- Funcionario vê só a si, salvo `pode_ver_todos = true`
- Admin vê todos
- Só admin cria/gerencia acessos; só super admin libera barbearias

### Configurações

1. **Dados da barbearia** — nome, responsável, logo, sobre, foto, WhatsApp  
2. **Perfil** — nome, telefone, idade, resumo, foto  
   - Admin: tick **`aparece_na_equipe`**  
3. **Convite de funcionario** — gerar link  

- Admin: os três itens  
- Funcionario: só o perfil  

### Perfil (admin e funcionario — mesmos dados)

- Nome, telefone, idade, resumo, foto  
- Admin dono-barbeiro: **não** cria outro usuario; usa `aparece_na_equipe`

### Identidade visual (tema da barbearia)

- **Sem** light/dark por usuário
- Admin escolhe em **/painel/tema**: temas prontos ou **Personalizar** (5 cores)
- Onboarding usa carrossel (um tema por vez)
- Temas prontos: Clássico, Navalha, Couro, Noite, Limpo, Madeira, Carbono, Areia, Índigo
- `tema_cores` (jsonb) guarda as cores quando `tema_marca = personalizado`

### O que cada um vê

| Quem | Experiência |
|------|-------------|
| Cliente (`/b`, `/m`) | Sem menu lateral; página full-screen com tema da barbearia |
| Admin (dono) | Menu: Home, Equipe, Tema, Configurações |
| Funcionario | Menu: Home, Equipe, Meu perfil; herda tema da barbearia |

---

## Etapa 6 — Pagamento (`pago_ate`)

**Entrega:** alertas e bloqueio por plano vencido.

**Status:** concluída no código.

Controle manual do super admin na coluna `pago_ate` da barbearia (painel da plataforma).

1. **Ao vencer** (até 24h de tolerância):
   - Continua usando
   - **Sininho** no topo com alerta (pague ou fale com o admin da aplicação)
   - Na **primeira vez**, **popup** com a mesma info
2. **24h após o vencimento**:
   - No **login**, **modal** sobre o pagamento
   - Depois **bloqueia** o painel até o super admin atualizar `pago_ate`

---

## Etapa 7 — Páginas públicas (links para o cliente)

**Entrega:** links sem login de cliente.

**Status:** concluída no código.

### Link da barbearia (todos)

- Rota: `/b/[slug]`
- Enviado pelo **admin**
- Dados da barbearia + cards de todos da equipe
- Card: foto, nome, idade, resumo (+ WhatsApp da barbearia)

### Link do funcionario (só ele)

- Rota: `/m/[slug-barbearia]/[slug-membro]` (ex.: `/m/barbearia-x/joao-silva`)
- Enviado pelo **funcionario** (ou divulgação individual)
- Só o card daquela pessoa (funcionario ou admin com `aparece_na_equipe`)

Links copiáveis em Configurações / Equipe.

---

## Etapa 8 — Testes

**Entrega:** testes automatizados (Vitest).

Lista inicial (detalhes de como rodar/escrever: **definir depois**):

- Isolamento entre barbearias
- Permissões do funcionario (ver todos / só a si)
- Convite: uso único e expiração 24h
- `pago_ate`: tolerância 24h → bloqueio

---

## Site de venda (pós-etapa 7)

Vitrine pública do produto The Barber Hub (não confundir com `/b` e `/m` da barbearia).

- [x] Home full-bleed no layout clássico (referência visual) + cores da logo (preto / ouro / branco)
- [x] Nav: Home, Quem somos, Contato + Login
- [x] Faixa “Fale conosco” no topo
- [x] Após login → painel da barbearia (ou plataforma no super admin)
- [x] Foto hero em `public/brand/hero.jpg`
- Contato: e-mail/WhatsApp placeholder até definir os oficiais

## Checklist rápido das etapas

| Etapa | Nome | Status |
|-------|------|--------|
| 0 | Preparação | Feita |
| 1 | App base + banco + RLS | Feita |
| 2 | Auth + super admin | Feita |
| 3 | Convites | Feita |
| 4 | Onboarding | Feita |
| 5 | Painel (Equipe + Configurações) | Feita |
| 6 | `pago_ate` (alerta + bloqueio) | Feita |
| 7 | Páginas públicas | Feita |
| 8 | Testes | Pendente (adiada) |
