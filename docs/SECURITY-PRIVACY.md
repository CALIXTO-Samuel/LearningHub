# Segurança e privacidade

O LearningHub é planejado para estudantes do 9º ano e do Ensino Médio, incluindo adolescentes. Privacidade e segurança são requisitos de produto, não ajustes posteriores.

## Regras obrigatórias

- Não inserir chaves de API, senhas, tokens ou dados pessoais em código versionado.
- Manter credenciais de provedores exclusivamente no servidor.
- Aplicar autorização no servidor em toda leitura, alteração, download ou exclusão de dados.
- Isolar registros por usuário e testar tentativas de acesso cruzado.
- Coletar apenas os dados necessários para as funções oferecidas.
- Definir finalidade, retenção e descarte para cada categoria de dado.
- Oferecer meios claros de acesso, correção, exportação e exclusão.
- Proteger arquivos enviados, limitar tamanho e formato, validar conteúdo e impedir execução.
- Registrar apenas eventos de auditoria necessários, evitando conteúdo sensível em logs.
- Usar HTTPS em ambientes publicados e cookies seguros para sessões.
- Aplicar limites de uso e proteção contra abuso nos endpoints de IA.
- Validar saídas estruturadas de IA antes de persistir ou exibir como dado confiável.

## IA e integridade pedagógica

- Identificar conteúdo gerado ou inferido por IA.
- Exibir incerteza quando a classificação não for segura.
- Não tratar sugestões automáticas como diagnóstico definitivo.
- Permitir correção pelo estudante.
- Não inferir fraude automaticamente a partir de troca de aba, perda de foco ou eventos semelhantes.

## Proteção de adolescentes

Antes de qualquer teste com estudantes reais ou lançamento público, revisar o tratamento de dados conforme a LGPD e as regras aplicáveis a crianças e adolescentes, incluindo transparência adequada à idade e participação de responsável quando exigida. Não coletar dados de menores para treinamento de modelos. Não iniciar piloto público antes dessa revisão.

## Resposta a incidentes

Definir responsáveis, canal de contato, processo de contenção, avaliação de impacto, comunicação e recuperação antes de armazenar dados reais.
