# LearningHub API — Cloudflare Workers

A API é separada da interface estática publicada no GitHub Pages.

## Preparação

Requisitos: conta Cloudflare, Node.js 20+, Wrangler CLI, D1 e R2.

```bash
npm install
npx wrangler login
npx wrangler d1 create learninghub
npx wrangler r2 bucket create learninghub-private-files
```

Copie o `database_id` retornado para `workers/api/wrangler.toml`, substituindo o valor de exemplo.

Aplique as migrações:

```bash
npx wrangler d1 migrations apply learninghub --remote --config workers/api/wrangler.toml
```

O cadastro está desligado por padrão (`REGISTRATION_ENABLED=false`). Não o habilite até concluir a revisão de privacidade e segurança para uso com estudantes.

Configure o segredo do provedor de IA apenas se for ativar o tutor:

```bash
npx wrangler secret put AI_API_KEY --config workers/api/wrangler.toml
npx wrangler secret put AI_MODEL --config workers/api/wrangler.toml
```

Publique:

```bash
npx wrangler deploy --config workers/api/wrangler.toml
```

Depois, defina a variável de Actions `NEXT_PUBLIC_API_BASE_URL` no GitHub com a URL pública do Worker e ajuste `ALLOWED_ORIGINS` para a origem do Pages.

## Rotas

- `GET /health`
- `POST /auth/register` e `POST /auth/login`
- `POST /auth/logout` e `GET /auth/me`
- `DELETE /account`
- `GET /sync` e `PUT /sync`
- `GET, POST /tasks`; `PATCH, DELETE /tasks/:id`
- `GET, POST /materials`; `DELETE /materials/:id`
- `POST /tutor` (Groq, se configurado)

Autenticação por token bearer, PBKDF2, limitação básica de tentativas e isolamento de registros por usuário.

## Limitações atuais

Upload/download R2 ainda não tem rotas. Também faltam verificação/recuperação de e-mail, MFA, testes automatizados de segurança, política formal de retenção e integração do tutor com materiais e histórico pedagógico. A API precisa de revisão independente e testes antes de ser considerada pronta para estudantes.
