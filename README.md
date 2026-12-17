# LearningHub

Plataforma web integrada de aprendizagem para estudantes do 9º ano e do Ensino Médio.

## O que existe nesta versão

A versão 0.2.0 entrega uma interface web responsiva e um protótipo funcional de navegação e interações locais:

- Painel inicial com tarefas e atalhos.
- Organização de tarefas: criar, concluir e excluir.
- Biblioteca de anotações: salvar, buscar e excluir.
- Prática com questões demonstrativas e feedback.
- Revisão com cartões de pergunta e resposta.
- Área de tutor com interface de conversa demonstrativa.
- Painel de progresso baseado nas atividades locais.
- Preferências para limpar os dados locais.

**Importante:** os dados desta demonstração são guardados no armazenamento local do navegador. Ainda não há conta, sincronização, banco de dados, upload de PDFs/imagens nem respostas reais de IA. A interface do tutor deixa essa limitação explícita. Não use dados pessoais sensíveis nesta versão.

## Executar localmente

Requisitos: Node.js 20.9+ e npm.

```bash
npm install
npm run dev
```

Acesse http://localhost:3000.

```bash
npm run lint
npm run typecheck
npm run build
```

## Arquitetura e próximos passos

- [Arquitetura](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Segurança e privacidade](docs/SECURITY-PRIVACY.md)

## Changelog

### 0.2.0
- Substituída a página institucional por um painel de aprendizagem responsivo.
- Implementadas interações locais para tarefas, anotações, questões, cartões e progresso.
- Criada navegação entre áreas do produto.
- Indicadas explicitamente as integrações ainda pendentes.

### 0.1.0
- Criado o repositório independente.
- Definida a visão inicial, princípios, arquitetura-alvo e roadmap.
- Criado o scaffold inicial da aplicação Next.js.
