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

Copie o database_id retornado para workers/api/wrangler.toml, substituindo o valor de exemplo.

Aplique as migrações e publique:

```bash
npx wrangler d1 migrations apply learninghub --remote --config workers/api/wrangler.toml
npx wrangler secret put AI_API_KEY --config workers/api/wrangler.toml
npx wrangler secret put AI_MODEL --config workers/api/wrangler.toml
npx wrangler deploy --config workers/api/wrangler.toml
```

Depois, defina NEXT_PUBLIC_API_BASE_URL nas variáveis de Actions do GitHub com a URL workers.dev e ajuste ALLOWED_ORIGINS com a origem do Pages.

## Rotas implementadas
- GET /health
- POST /auth/register e POST /auth/login
- POST /auth/logout e GET /auth/me
- DELETE /account
- GET/POST /tasks; PATCH/DELETE /tasks/:id
- GET/POST /materials; DELETE /materials/:id
- POST /tutor (Groq, se AI_API_KEY estiver configurada)

A autenticação usa tokens bearer, PBKDF2 para derivação de senha, limitação básica de tentativas e isolamento de registros pelo usuário.

## Pendências antes de dados reais
Upload e download R2 ainda não possuem rotas. Também faltam verificação/recuperação de e-mail, MFA, testes automatizados de segurança, política formal de retenção e integração do tutor com os materiais. A API precisa de revisão independente, testes e configuração real no Cloudflare antes de ser considerada pronta para estudantes.
