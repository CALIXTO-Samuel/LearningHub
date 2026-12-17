# LearningHub

Plataforma web integrada de aprendizagem para estudantes do 9º ano e do Ensino Médio.

## Publicação e arquitetura

- **Interface:** Next.js com exportação estática para GitHub Pages.
- **API:** Cloudflare Workers.
- **Banco de dados:** Cloudflare D1.
- **Arquivos:** bucket Cloudflare R2 previsto; upload ainda não implementado.
- **Tutor:** integração server-side com Groq, ativada apenas quando a chave estiver configurada.

O GitHub Pages não executa backend. A interface e a API são publicadas separadamente, mas formam um único produto.

## O que está implementado no repositório

- Painel responsivo com navegação entre as áreas.
- Organização de tarefas, biblioteca de anotações, questões demonstrativas, cartões de revisão e painel de progresso.
- Modo demonstração local.
- Tela de entrada e criação de conta conectadas à API.
- API com autenticação por token, derivação de senha PBKDF2, sessões, limites básicos de tentativas, tarefas, materiais, sincronização por usuário e endpoint do tutor.
- Migração inicial do D1.
- Workflows de CI e publicação no GitHub Pages.

## O que ainda depende de configuração ou desenvolvimento

O site ainda não está publicado e o Worker ainda não foi implantado em uma conta Cloudflare. Para ativar contas reais, é necessário criar o banco D1, configurar o Worker e definir a variável `NEXT_PUBLIC_API_BASE_URL` no GitHub.

O cadastro público permanece desativado por padrão. Não habilite cadastro de estudantes antes da revisão de privacidade, segurança e requisitos legais aplicáveis a menores. Upload R2, recuperação de senha, verificação de e-mail, MFA, diagnóstico por habilidade, banco curricular completo e revisão espaçada adaptativa ainda não estão concluídos.

## Executar localmente

Requisitos: Node.js 20.9+ e npm.

```bash
npm install
npm run dev
```

Acesse http://localhost:3000.

Para validar:

```bash
npm run lint
npm run typecheck
npm run build
```

## Publicação

Consulte [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) e [workers/api/README.md](workers/api/README.md).

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Segurança e privacidade](docs/SECURITY-PRIVACY.md)
- [Publicação](docs/DEPLOYMENT.md)

## Changelog

### 0.3.0
- Configurada a exportação estática para GitHub Pages.
- Criado workflow de publicação automática do site.
- Criada API Cloudflare Workers com autenticação, sessões e rotas de estudo.
- Criado esquema inicial de banco Cloudflare D1.
- Integrados login, modo demonstração e sincronização de tarefas e materiais.
- Mantido o cadastro público desativado por padrão.

### 0.2.0
- Painel responsivo, tarefas, biblioteca local, prática, revisão e progresso.
- Interface de tutor com integração pendente.

### 0.1.0
- Repositório independente e scaffold Next.js.
- Visão, arquitetura e roadmap iniciais.
