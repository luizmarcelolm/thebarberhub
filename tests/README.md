# Testes de segurança e permissões

Rodam contra o Supabase real (o mesmo do `.env.local`), usando **só** os 5 usuários
e as 2 barbearias de teste definidos em `.env.test`.

## Como rodar

```
npm run test:seguranca   # banco: papéis, isolamento, convites, pagamento, storage (~3-6 min)
npm run test:unit        # validação de imagem, sem banco (~3 s)
```

Rode sempre depois de mexer em: migrations/RLS, `src/app/**/actions.ts`,
`src/lib/auth/*`, upload de arquivos ou regras de plano/pagamento.

## O que cada arquivo cobre

| Arquivo | O que testa |
|---|---|
| `00-migracoes-ativas` | As migrations de segurança estão aplicadas (roda primeiro; se falhar, ignore o resto) |
| `funcionario` | O que o funcionário pode / não pode |
| `admin` | O que o admin pode / não pode |
| `super-admin` | O que o super admin pode (e que não é bloqueado) |
| `isolamento` | Barbearia A x B nos dois sentidos + visitante sem login |
| `convites` | Funcionário não lê/forja convites; admin só cria convite de funcionário |
| `pagamento` | Bloqueio por plano vencido no banco (regras de data) |
| `storage` | Bucket `uploads`: leitura pública, escrita só pelo servidor |
| `usuario-sem-perfil` | Conta nova sem perfil não se auto-promove |
| `unit/upload-imagem` | Validação por conteúdo (magic bytes) e tamanho |

## Segurança dos próprios testes

- Antes de começar, o setup valida papéis e barbearias dos 5 usuários; se algo não
  bater, **aborta sem tocar em nada**.
- Fotografa o estado original e o devolve no final. Se uma execução travar, a
  próxima restaura o original antes de começar (`tests/.estado/`, ignorado no git).
- Tudo que os testes criam leva o prefixo `TESTE_AUTO` / `teste_auto_` e só isso
  é apagado. Barbearias reais nunca são lidas nem alteradas (tudo é por ID).
- O `pago_ate` das barbearias de teste é ajustado automaticamente (hoje + 30 dias)
  durante a execução e devolvido ao original depois.
