# LearningHub

Plataforma integrada de aprendizagem para estudantes do 9º ano e do Ensino Médio.

O LearningHub combina organização dos estudos, materiais, tutoria guiada, prática por habilidades, revisão e acompanhamento de domínio em uma única experiência. Não é uma coleção de chatbots independentes: os módulos compartilham o mesmo contexto acadêmico e o mesmo histórico de aprendizagem.

## Estado do projeto

**Fase:** fundação do produto  
**Versão:** 0.1.0  
**Status:** scaffold inicial; ainda não é um produto funcional nem está pronto para uso com estudantes.

## Princípios

- Aprendizagem antes de respostas prontas: explicar, orientar, praticar e verificar compreensão.
- Progresso baseado em evidências: tentativas, respostas, erros e revisões alimentam o diagnóstico.
- Um único perfil acadêmico e um histórico compartilhado.
- O estudante pode consultar, corrigir e excluir seus dados.
- IA como apoio pedagógico, com incerteza explícita e possibilidade de revisão humana.
- Acessibilidade, privacidade e segurança desde a arquitetura.

## Módulos planejados

- **Meu espaço:** painel, objetivos e percurso de aprendizagem.
- **Organização:** agenda, tarefas e planejamento.
- **Biblioteca:** materiais, arquivos, anotações e fontes.
- **Tutor:** explicações e orientação socrática.
- **Praticar:** exercícios, desafios e atividades interativas.
- **Domínio:** habilidades, diagnóstico, lacunas e evolução.
- **Revisar:** revisões espaçadas, flashcards e caderno de erros.

## Tecnologia inicial

- Next.js App Router, React e TypeScript.
- PostgreSQL como banco relacional.
- Camada de acesso a dados e autenticação a definir e validar antes de produção.
- Provedores de IA isolados atrás de uma interface de serviço; nenhuma chave de API no navegador ou no repositório.
- Testes automatizados e integração contínua.

A arquitetura detalhada e as decisões pendentes estão em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Requisitos

- Node.js 20.9 ou superior.
- npm.
- PostgreSQL para os recursos persistentes (a integração será implementada em uma etapa posterior).

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

Comandos disponíveis:

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
```

## Configuração

Copie `.env.example` para `.env.local quando as integrações forem implementadas. Nunca publique credenciais, tokens ou chaves de API.

## Roadmap

Consulte [docs/ROADMAP.md](docs/ROADMAP.md). As etapas serão consideradas concluídas somente após implementação e testes.

## Privacidade e segurança

O público inclui adolescentes. Antes de qualquer piloto com estudantes, será necessário implementar controles de acesso, minimização de dados, exclusão/exportação, retenção definida, proteção de arquivos e revisão de privacidade e consentimento com participação de responsável quando aplicável. Consulte [docs/SECURITY-PRIVACY.md](docs/SECURITY-PRIVACY.md).

## Changelog

### 0.1.0 — Fundação
- Criado o repositório independente.
- Definida a visão inicial, princípios, arquitetura-alvo e roadmap.
- Criado o esqueleto inicial da aplicação Next.js.
