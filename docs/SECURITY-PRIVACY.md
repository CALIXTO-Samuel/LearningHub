# Segurança e privacidade

O LearningHub é planejado para estudantes do 9º ano e do Ensino Médio, incluindo adolescentes. Privacidade e segurança são requisitos de produto, não ajustes posteriores.

## Controles já presentes no código

- Senhas derivadas no servidor com PBKDF2 e salt aleatório.
- Tokens de sessão armazenados como hash no banco.
- Sessões com expiração.
- Limitação básica de tentativas para cadastro, login e tutor.
- Consultas de tarefas e materiais sempre filtradas pelo identificador do usuário autenticado.
- CORS por lista explícita de origens.
- Credenciais de IA mantidas no servidor.
- Cadastro público desativado por padrão.
- Token do navegador mantido em sessionStorage, não em URL.

Esses controles são uma primeira camada e ainda precisam de testes independentes.

## Requisitos antes de uso real

- Não inserir chaves de API, senhas, tokens ou dados pessoais em código versionado.
- Aplicar autorização no servidor em toda leitura, alteração, download ou exclusão.
- Testar isolamento entre contas e tentativas de acesso cruzado.
- Implementar verificação e recuperação de e-mail, MFA conforme risco, proteção contra abuso e gestão de sessões.
- Definir finalidade, retenção, backup, descarte e exportação dos dados.
- Implementar upload privado com limites, validação real de tipo, verificação e autorização de downloads.
- Usar HTTPS em ambientes publicados.
- Não registrar conteúdo sensível em logs.
- Validar saídas estruturadas de IA antes de tratá-las como dados confiáveis.
- Fazer revisão de dependências, segurança, acessibilidade e testes de carga.

## Proteção de adolescentes

O cadastro público permanece desativado por padrão via `REGISTRATION_ENABLED=false`. Não altere esse controle antes de uma revisão jurídica e de privacidade adequada à LGPD e às regras aplicáveis a crianças e adolescentes, incluindo transparência apropriada à idade e participação de responsável quando exigida. Não coletar dados de menores para treinamento de modelos. Não iniciar piloto público antes dessa revisão.

## IA e integridade pedagógica

- Identificar conteúdo gerado ou inferido por IA.
- Exibir incerteza quando a classificação não for segura.
- Não tratar sugestões automáticas como diagnóstico definitivo.
- Permitir correção pelo estudante.
- Não inferir fraude automaticamente a partir de troca de aba, perda de foco ou eventos semelhantes.

## Resposta a incidentes

Definir responsáveis, canal de contato, processo de contenção, avaliação de impacto, comunicação e recuperação antes de armazenar dados reais.
