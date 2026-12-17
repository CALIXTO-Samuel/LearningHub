# Arquitetura — LearningHub

## Arquitetura de publicação

- **Frontend:** Next.js App Router, React e TypeScript, exportado como site estático para GitHub Pages.
- **API:** Cloudflare Workers, independente da interface.
- **Persistência:** Cloudflare D1 com migração SQL inicial.
- **Arquivos:** bucket R2 reservado; rotas de upload/download ainda não implementadas.
- **IA:** chamada server-side ao endpoint compatível com OpenAI da Groq; chave configurada como segredo do Worker.
- **Integração:** a URL pública da API é injetada no build pelo valor de Actions `NEXT_PUBLIC_API_BASE_URL`.

GitHub Pages não executa código de servidor. Por isso, autenticação, autorização, dados e IA ficam no Worker.

## Estado implementado — versão 0.3.0

- Interface responsiva com painel, organização, biblioteca, tutor, prática, revisão e progresso.
- Modo demonstração local.
- Tela de acesso com login/cadastro ligada à API quando configurada.
- Sessões bearer com tokens aleatórios, armazenando no banco somente o hash do token.
- Senhas derivadas com PBKDF2 e salt aleatório.
- Limitação básica de tentativas de autenticação e tutor.
- Rotas de tarefas, materiais, sincronização e tutor.
- Isolamento de consultas por usuário.
- Cadastro público desativado por padrão.
- Workflow de CI e workflow de publicação GitHub Pages.

O código ainda precisa passar por build, lint, typecheck e revisão de segurança. A API não está implantada numa conta Cloudflare e o site não está publicado.

## Módulos de domínio previstos

1. Identidade e perfil acadêmico.
2. Organização: agenda, tarefas e objetivos.
3. Biblioteca: materiais, arquivos, anotações e referências.
4. Aprendizagem: disciplinas, unidades, conceitos e habilidades.
5. Tutor: explicações, perguntas orientadoras e feedback.
6. Prática: questões, tentativas, atividades e desafios.
7. Diagnóstico: evidências, lacunas, nível de confiança e recomendações.
8. Domínio: evolução por habilidade e critérios de proficiência.
9. Revisão: agendamento, flashcards e caderno de erros.
10. Observabilidade e segurança.

## Modelo conceitual

User, LearnerProfile, Subject, Topic, Skill, LearningResource, Assessment, Question, Attempt, Response, Evidence, MasteryRecord, StudyTask, ReviewSchedule, TutorSession e Message.

O esquema inicial já possui usuários, sessões, tarefas, materiais, tentativas e rate limits. As demais entidades ainda precisam de migrações.

## Fluxo de aprendizagem pretendido

1. O estudante adiciona um material ou informa um assunto.
2. O sistema sugere conceitos e habilidades com incerteza explícita.
3. O estudante confirma ou corrige a interpretação.
4. Uma atividade diagnóstica coleta evidências.
5. O sistema propõe um percurso de aprendizagem, prática e revisão.
6. Cada tentativa atualiza evidências e estimativas de domínio.
7. O percurso seguinte considera progresso, dificuldade e revisões pendentes.

## Regras pedagógicas

- O tutor orienta o raciocínio e adapta a ajuda.
- Recomendações explicam as evidências que as motivaram.
- Um erro isolado não define domínio baixo.
- Sugestões automáticas podem ser corrigidas.
- Eventos de navegação/foco nunca são prova automática de fraude.

## Reaproveitamento dos projetos anteriores

Central de Estudos e NeuroPlayDockIA são referências e fontes potenciais de componentes, não dependências de execução. Antes de portar código, cada componente será avaliado quanto a licença, segurança, acessibilidade, testes e acoplamento. Os repositórios originais permanecem intactos.
