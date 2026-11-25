# The Barber Hub — Escopo do projeto

Última atualização: 2026-11-25

Documento vivo: só entra o que foi definido juntos. Sem feature inventada.

---

## Objetivo

SaaS multi-tenant para barbearias.

- Super admin (dono da plataforma): acesso a todas as barbearias e dados
- Cada barbearia vê somente os próprios dados
- Pagamento do plano: combinado e feito com o super admin; depois o acesso é liberado por link

---

## Fluxo comercial

1. Barbearia fecha o plano mensal e faz o pagamento com o super admin
2. Super admin envia **um link de convite**
3. A partir desse link, o admin cria a identidade da barbearia e o próprio acesso
4. Admin configura a barbearia e convida funcionarios também por link

---

## Onboarding (primeira vez)

1. Criar login: nome, telefone, e-mail, senha
2. Configurar a barbearia:
   - Nome da barbearia
   - Nome do responsável
   - Logo
   - Sobre
   - Foto (opcional)
   - WhatsApp
3. Tema: **Light / Dark** (sem escolha de cor solta)
   - Na tela, um **ícone** para alternar entre claro e escuro (também depois do onboarding)
4. Convidar funcionarios por link (**pode pular** e fazer depois)
5. Finalização com animação de confete → entra no painel

Nas próximas entradas, o usuário vai direto ao painel (sem repetir o wizard).

---

## Papéis

| Papel | Quem | Escopo |
|--------|------|--------|
| `super_admin` | Dono da plataforma (The Barber Hub) | Toda a plataforma; envia convite da barbearia. **Criado manualmente** no Auth + tabela `usuarios` (sem convite) |
| `admin` | Dono da barbearia | Só a barbearia dele; convida/gerencia equipe; define permissões |
| `funcionario` | Equipe da barbearia | Só a barbearia; vê a si + o que o admin liberar |

---

## Permissões do funcionario

Sempre:

- Vê **os próprios dados** (a si mesmo)

Admin marca (true/false):

1. **Ver todos** (equipe da barbearia — todos os cards)

Regras:

- Admin vê todos os membros da equipe
- Funcionario vê só o próprio card, a menos que tenha a flag “ver todos”
- Só o admin cria/gerencia acessos da barbearia
- Só o super admin libera novas barbearias (via convite)

---

## Convites

- Onboarding de admin e de funcionario: **por link**
- Cada link: **uso único**
- Validade: **24 horas**
- Depois de usado ou expirado: **apagado** do banco
- Quem já usou o link não pode reencaminhar o mesmo link para outra pessoa entrar
- Novo funcionario = **novo convite**

---

## Perfil da equipe (admin e funcionario)

**Admin** e **funcionario** usam os **mesmos dados de perfil**:

- Nome
- Telefone
- Idade
- Resumo
- Foto

- **Funcionario:** preenche ao aceitar o convite; pode alterar depois em Configurações
- **Admin:** preenche/atualiza em Configurações (Perfil)
- **Admin dono-barbeiro:** não precisa criar outro usuario; marca **`aparece_na_equipe`** para entrar nos cards da Equipe e no link público (com os mesmos dados acima)

---

## Menu lateral

Por enquanto: **somente a lista de itens** (não vamos criar o menu/UI ainda).

Itens:

- Equipe
- Configurações

### Configurações

Itens da tela:

1. **Dados da barbearia** — nome, nome do responsável, logo, sobre, foto, WhatsApp (e demais campos da barbearia)
2. **Perfil do usuário** — nome, telefone, idade, resumo, foto  
   - Se for **admin:** também o tick **`aparece_na_equipe`** (mostrar nos cards / links públicos)
3. **Convite de funcionario** — gerar link de convite

Quem acessa o quê:

- **Admin:** os três itens
- **Funcionario:** só o **perfil do usuário** (não edita a barbearia nem gera convite)

---

## Equipe

Ao clicar em **Equipe**, um **card por membro** da equipe  
(funcionarios + admin com `aparece_na_equipe`).

Cada card mostra os mesmos dados de perfil:

- Foto
- Nome
- Idade
- Resumo

---

## Página pública (links para o cliente)

Sem cadastro / login de cliente final. Dois tipos de link:

### 1. Link da barbearia (todos os funcionarios)
- Normalmente enviado pelo **admin** (dono da barbearia)
- Mostra dados da barbearia + **cards de todos** os membros da equipe
- Cada card: foto, nome, idade, resumo (+ WhatsApp da barbearia / contato conforme configurado)

### 2. Link do funcionario (só ele)
- Enviado pelo **funcionario** (ou quem quiser divulgar só aquela pessoa)
- Mostra o **card só daquela pessoa** (foto, nome, idade, resumo)

Os links podem ser copiados em Configurações / Equipe para enviar ao cliente (WhatsApp, Instagram, etc.).

---

## Tabelas

### 1. `barbearias`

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
| `pago_ate` | Até quando o plano está pago (acesso ativo se hoje ≤ essa data) |
| `criado_em` | Data de criação |
| `atualizado_em` | Data da última atualização |

Pagamentos: por enquanto só `pago_ate` na barbearia (controle manual do super admin). Se no futuro existir tabela `pagamentos`, esta coluna continua como referência de acesso e deve ser atualizada junto.

### Quando `pago_ate` vencer

1. **Ao vencer** (ainda dentro das 24h de tolerância):
   - Continua podendo usar
   - **Sininho** no topo com alerta: pagamento expirado — faça o pagamento ou entre em contato com o admin da aplicação
   - Na **primeira vez**, **popup** com a mesma informação
2. **24 horas após o vencimento**:
   - Ao fazer **login**, **modal** avisando sobre o pagamento / contato com o admin da aplicação
   - Em seguida o acesso é **bloqueado** — **não deixa entrar** no painel até o super admin atualizar o `pago_ate`

### 2. `usuarios`

Perfil ligado ao Auth do Supabase (e-mail e senha ficam no Auth).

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
| `tema` | `light` / `dark` |
| `pode_ver_todos` | Flag: ver todos os cards da equipe |
| `aparece_na_equipe` | Se `true`, entra nos cards (útil para admin que também atende) |
| `criado_em` | Criação |
| `atualizado_em` | Atualização |

Quem aparece nos cards da Equipe / links públicos: `funcionario` **ou** `admin` com `aparece_na_equipe = true`.

Ao clicar no ícone Light/Dark na tela, o valor de `tema` é **atualizado no banco** também — assim na próxima entrada mantém a escolha.

### 3. `convites`

Serve para **os dois**: convite de `admin` e de `funcionario` (diferenciados pela coluna `papel`).

| Coluna | Observação |
|--------|------------|
| `id` | Identificador |
| `token` | Código único do link |
| `barbearia_id` | Barbearia (pode começar vazio no primeiro admin; preenche no onboarding) |
| `papel` | `admin` ou `funcionario` |
| `convidado_por` | Quem gerou (`usuarios.id`) |
| `pode_ver_todos` | Para funcionario (opcional no convite) |
| `expira_em` | Criado + 24 horas |
| `usado_em` | Quando foi usado (vazio = ainda não usado) |
| `criado_em` | Criação |

Uso único; após usado ou expirado → apagado.

---

## Fotos (padrão)

- Pensado para foto tirada no **celular** (selfie / foto normal)
- No upload, abre um **modal** para ajustar: **zoom** e **cortar**
- Enquadramento padrão dos perfis/cards: **quadrado (1:1)** — encaixa bem foto de celular e deixa todos os cards iguais
- Logo da barbearia também passa pelo ajuste no modal (mesmo fluxo de zoom/cortar)

---

## Responsividade

- Todo o site/app deve ser **responsivo**
- Usável em **desktop e mobile**

---

## Stack

| Camada | Ferramenta |
|--------|------------|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS |
| Backend / banco | Supabase (Postgres, Auth, Storage, RLS) |
| Migrations | Supabase (SQL via CLI) |
| Upload / crop de foto | Supabase Storage + crop no frontend |
| Testes | Vitest |

**Não usamos agora:** Express, Prisma.

### Variáveis de ambiente (`.env`)

Valores vêm do painel do Supabase (Project Settings → API) e da URL do app:

| Variável | Uso |
|----------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon) — usada no browser com RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave secreta (só no servidor) — operações admin (ex.: convites); **nunca** expor no front |
| `NEXT_PUBLIC_APP_URL` | URL do site (para montar links de convite e links públicos) |

Arquivo `.env` / `.env.local` **não** vai para o Git.

---

## Regras técnicas já combinadas

- Isolamento multi-tenant: dados sempre ligados à barbearia
- Segurança: RLS no Supabase; mínimo privilégio por papel/flag
- Projeto Supabase: `thebarberhub` (projeto dedicado; não misturar schema com outro app)

---

## Ordem de construção

1. Tabelas + RLS (isolamento)
2. Auth + convites + papéis
3. Onboarding
4. Painel (menu + telas)
5. Página pública
6. Testes automatizados prioritários:
   - Isolamento entre barbearias
   - Permissões do funcionario (ver todos / só a si)
