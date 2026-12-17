# Publicação do LearningHub

## Arquitetura
O GitHub Pages publica a interface estática. A API roda separadamente no Cloudflare Workers e os dados ficam no D1. O GitHub Pages sozinho não executa servidor, autenticação nem banco de dados.

## GitHub Pages
1. Abra Settings → Pages no repositório.
2. Em Build and deployment, selecione **GitHub Actions**.
3. Em Settings → Secrets and variables → Actions → Variables, crie NEXT_PUBLIC_API_BASE_URL com a URL pública do Worker.
4. Faça push na main. O workflow .github/workflows/pages.yml compila e publica a pasta out.
5. Endereço esperado: https://calixto-samuel.github.io/LearningHub/.

## Cloudflare
Siga workers/api/README.md. Crie D1 e R2, aplique migrações, configure segredos e publique o Worker.
ALLOWED_ORIGINS deve incluir https://calixto-samuel.github.io (sem o caminho /LearningHub).

## Antes de abrir para estudantes
Validar CORS, autenticação, isolamento entre contas, exclusão, backup, retenção, segurança e proteção de dados de crianças e adolescentes conforme LGPD. Não habilitar cadastro público antes dessa revisão.
