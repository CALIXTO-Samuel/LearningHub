# Roadmap

Uma etapa só será marcada como concluída após implementação, revisão e testes.

## Etapa 0 — Fundação e interface
- [x] Repositório independente e scaffold Next.js.
- [x] Interface responsiva e navegação.
- [x] Painel, tarefas, materiais, prática, cartões e progresso demonstrativos.

## Etapa 1 — Publicação e backend inicial
- [x] Configurar exportação estática para GitHub Pages.
- [x] Criar workflow de publicação.
- [x] Criar API Cloudflare Workers.
- [x] Criar migração inicial D1.
- [x] Implementar autenticação por token e derivação de senha PBKDF2.
- [x] Implementar tarefas, materiais e sincronização por usuário.
- [x] Implementar endpoint de tutor com chave server-side.
- [x] Manter cadastro público desativado por padrão.
- [ ] Confirmar CI, lint, typecheck e build bem-sucedidos.
- [ ] Implantar e testar API e banco na conta Cloudflare.
- [ ] Publicar e verificar o site Pages.

## Etapa 2 — Contas e segurança
- [ ] Verificação e recuperação de e-mail.
- [ ] Gestão de sessões e controles adicionais de autenticação.
- [ ] Exclusão/exportação de dados testada ponta a ponta.
- [ ] Limites de abuso e monitoramento reforçados.
- [ ] Revisão de segurança independente.
- [ ] Revisão LGPD e proteção de crianças e adolescentes.

## Etapa 3 — Núcleo pedagógico
- [ ] Perfil acadêmico e etapa escolar.
- [ ] Disciplinas, tópicos e habilidades curriculares.
- [ ] Banco de questões associado a habilidades.
- [ ] Tentativas, feedback e caderno de erros.
- [ ] Diagnóstico com evidências e confiança.
- [ ] Estimativa de domínio por habilidade.
- [ ] Revisão espaçada adaptativa.
- [ ] Percursos personalizados de aprendizagem.

## Etapa 4 — Materiais inteligentes e IA
- [ ] Upload privado PDF/imagem via R2.
- [ ] Extração de texto e validação de arquivos.
- [ ] Sugestão de conceitos e habilidades a partir de materiais.
- [ ] Tutor contextualizado com materiais e histórico.
- [ ] Saídas estruturadas validadas e prompts versionados.
- [ ] Avaliação da qualidade pedagógica e proteção contra alucinações.

## Etapa 5 — Piloto
- [ ] Testes automatizados unitários, integração e ponta a ponta.
- [ ] Testes de segurança, acessibilidade e dispositivos.
- [ ] Política de privacidade, suporte e incidentes.
- [ ] Piloto controlado após autorizações e revisão necessárias.

## Critério de beta

Não anunciar beta público antes de autenticação e isolamento testados, exclusão/exportação, fluxo pedagógico validado, segurança, privacidade, monitoramento e testes essenciais.
