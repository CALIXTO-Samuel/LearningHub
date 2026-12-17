# Arquitetura — LearningHub

## Objetivo

Construir uma plataforma web única de aprendizagem. Organização, materiais, tutor, prática, diagnóstico e revisão devem compartilhar identidade, dados acadêmicos e histórico de eventos. Não serão seis produtos independentes ligados por atalhos.

## Estado implementado — versão 0.2.0

A aplicação Next.js já contém uma interface responsiva com navegação entre painel, organização, biblioteca de anotações, tutor demonstrativo, prática com questões de exemplo, revisão por cartões e progresso local.

Nesta etapa, tarefas, anotações, respostas e cartões são guardados no localStorage do navegador. Não há autenticação, sincronização entre dispositivos, persistência no servidor, upload de documentos ou integração com IA. O tutor informa claramente que a integração ainda está pendente. Esta versão é um protótipo funcional de interface, não um ambiente pronto para dados reais de estudantes.

## Arquitetura-alvo

A primeira versão conectada será um monólito modular:

- **Aplicação web:** Next.js App Router, React e TypeScript.
- **Domínio:** módulos organizados por contexto de negócio, com regras fora dos componentes visuais.
- **Persistência:** PostgreSQL com migrações versionadas.
- **Acesso a dados:** camada de repositórios/serviços e validação de entrada.
- **Autenticação:** sessões seguras, autorização no servidor e isolamento por usuário.
- **IA:** adaptadores server-side para provedores substituíveis; prompts versionados e saídas estruturadas validadas.
- **Arquivos:** armazenamento privado com autorização por usuário, limites de tamanho e verificação de tipo.
- **Qualidade:** testes unitários, integração e ponta a ponta; CI em pull requests.

O monólito modular reduz a complexidade operacional no início e mantém fronteiras claras para uma futura extração de serviços, caso métricas reais justifiquem.

## Módulos de domínio

1. Identidade e perfil acadêmico.
2. Organização: agenda, tarefas e objetivos.
3. Biblioteca: materiais, arquivos, anotações e referências.
4. Aprendizagem: disciplinas, unidades, conceitos e habilidades.
5. Tutor: explicações, perguntas orientadoras e feedback.
6. Prática: questões, tentativas, atividades e desafios.
7. Diagnóstico: evidências, lacunas, nível de confiança e recomendações.
8. Domínio: evolução por habilidade e critérios de proficiência.
9. Revisão: agendamento, flashcards e caderno de erros.
10. Observabilidade e segurança: auditoria de acesso e eventos técnicos necessários.

## Modelo conceitual compartilhado

- **User:** identidade e preferências.
- **LearnerProfile:** etapa escolar, série e contexto acadêmico.
- **Subject / Topic / Skill:** estrutura curricular e habilidades.
- **LearningResource:** arquivo ou material com metadados e origem.
- **Assessment / Question:** avaliação, questão e associação a habilidades.
- **Attempt / Response:** resposta, resultado e feedback.
- **Evidence:** evidência observada, origem, data e confiança.
- **MasteryRecord:** estimativa de domínio por habilidade, com histórico.
- **StudyTask / ReviewSchedule:** próxima ação e revisão.
- **TutorSession / Message:** interação pedagógica ligada ao contexto de estudo.

O modelo será refinado antes das migrações de banco. Uma inferência de IA não deve ser registrada como fato confirmado: origem, confiança e possibilidade de correção precisam ser preservadas.

## Fluxo de aprendizagem

1. O estudante adiciona um material ou informa um assunto.
2. O sistema extrai texto e sugere tópicos/habilidades, mostrando incertezas.
3. O estudante confirma ou corrige a interpretação.
4. Uma atividade diagnóstica coleta evidências iniciais.
5. O sistema propõe um percurso: aprender, praticar e revisar.
6. Cada tentativa atualiza evidências e estimativas de domínio.
7. O percurso seguinte considera progresso, dificuldade, tempo disponível e revisões pendentes.

## Regras pedagógicas

- O tutor deve orientar o raciocínio e adaptar a ajuda; não apenas entregar respostas.
- Recomendações precisam explicar a evidência que as motivou.
- Um erro isolado não define incapacidade ou domínio baixo.
- O estudante pode contestar uma classificação ou corrigir um dado.
- Eventos de navegação/foco, se futuramente coletados em contexto de avaliação, são sinais contextuais e nunca prova automática de fraude.
- A plataforma não deve prometer notas, aprovação ou domínio sem evidência suficiente.

## Reaproveitamento dos projetos anteriores

A Central de Estudos e o NeuroPlayDockIA são referências e fontes potenciais de componentes/fluxos, não dependências de execução. Antes de portar código, cada componente será avaliado quanto a licença, segurança, acessibilidade, testes, acoplamento e adequação ao modelo compartilhado. Os repositórios originais permanecerão intactos.

## Decisões ainda abertas

- Provedor e estratégia de autenticação.
- ORM/migrações e estratégia de backup.
- Serviço de armazenamento de arquivos.
- Provedor de IA, limites de uso e avaliação de qualidade.
- Currículos e taxonomia de habilidades por etapa.
- Política de retenção, consentimento e controles para menores.
