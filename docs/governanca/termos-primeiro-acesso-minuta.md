# Primeiro acesso — minuta 0.1 (01/12/2026)

**Não aprovada para uso assistencial ou aceite vinculante.**

## Termos de uso

O Gestário APS é uma ferramenta complementar de organização e acompanhamento do cuidado pré-natal, destinada a profissionais autorizados. Não constitui prontuário oficial, sistema de notificação compulsória, canal de urgência ou substituto de avaliação clínica.

Utilize apenas uma conta individual, mantenha suas credenciais protegidas e encerre a sessão ao terminar o uso, especialmente em equipamentos compartilhados. Acesse somente registros necessários às suas atribuições e respeite as orientações do serviço de saúde.

Confira a exatidão e a atualidade dos registros, inclusive dados importados, cálculos, alertas e classificações. Informações ausentes ou inconsistentes devem ser verificadas nas fontes adequadas. A disponibilidade da ferramenta pode sofrer interrupções; mantenha os registros exigidos nos sistemas oficiais.

O uso indevido poderá ser objeto de medidas de segurança e apuração conforme a legislação e as normas institucionais. As responsabilidades de usuários, instituição e fornecedores permanecem regidas pela legislação aplicável; este termo não exclui direitos nem afasta obrigações legais.

Declaração: Compreendo a finalidade e as condições de uso do Gestário APS.

## Política de privacidade e proteção de dados

A ferramenta pode tratar dados cadastrais da conta e informações de identificação e saúde de pacientes, que exigem proteção reforçada. O tratamento deve ter finalidade legítima, base legal adequada, necessidade, segurança e respeito aos direitos dos titulares, conforme a Lei nº 13.709/2018 (LGPD).

Não importe, registre, consulte, exporte ou compartilhe dados para os quais não possua autorização institucional. Utilize somente os dados necessários ao acompanhamento. Não compartilhe credenciais, capturas de tela, planilhas ou informações identificáveis por canais não autorizados.

Comunique suspeitas de acesso indevido, vazamento, perda ou erro de dados pelo canal institucional designado. O aceite desta política pela profissional registra ciência das regras de uso e não equivale ao consentimento das pacientes nem autoriza, isoladamente, o tratamento de dados de saúde.

Antes da publicação oficial, esta política deverá identificar os agentes de tratamento, as bases legais, finalidades, categorias de dados, destinatários, armazenamento, prazos de retenção, direitos e canais para seu exercício, inclusive informações sobre fornecedores e transferências internacionais quando aplicáveis. Esses elementos dependem da definição institucional.

Declaração: Estou ciente das regras de confidencialidade e tratamento de dados pessoais.

## Termo de ciência e responsabilidade profissional

Estou ciente de que o Gestário APS é uma ferramenta auxiliar, destinada a facilitar a organização do acompanhamento pré-natal. O preenchimento nesta ferramenta não substitui o registro obrigatório no Prontuário Eletrônico do Cidadão (PEC) da estratégia e-SUS APS, nem os fluxos oficiais de alimentação do Siaps e demais sistemas aplicáveis ao serviço de saúde.

O registro no Gestário APS, isoladamente, não comprova envio, validação, contabilização de indicadores, cumprimento de metas ou recebimento de informação pelos sistemas oficiais. A profissional deve manter os registros exigidos nos canais institucionais competentes, de acordo com suas atribuições.

Alertas de pendências, estimativas de idade gestacional, sugestões e instrumentos de classificação são recursos de apoio. Devem ser conferidos com os dados da paciente, protocolos vigentes e julgamento profissional. Não constituem prescrição automática, diagnóstico definitivo ou substituição da assistência.

Reconheço meu dever de sigilo, uso autorizado, conferência das informações e observância das normas éticas e institucionais. A ciência desses deveres não transfere integralmente ao usuário os riscos do software, nem exonera os responsáveis por falhas técnicas, segurança ou tratamento de dados que lhes sejam legalmente atribuíveis.

Declaração: Reconheço que o Gestário APS não substitui os sistemas oficiais de saúde.

## Requisitos de implementação definitiva
- Confirmar controlador(es), operador(es), encarregado/canal institucional, bases legais (inclusive art. 11 da LGPD), retenção, finalidade, fluxos e compartilhamentos, hospedagem/transferências e medidas de segurança. Revisão com coordenação PET-Saúde, instituições responsáveis e jurídico/encarregado. Não presumir conformidade nem consentimento da paciente.
- Apresentar antes de dados clínicos, após autenticação e conclusão do perfil/aprovação pertinente, também a contas antigas sem aceite e login Google. Recusa mantém acesso restrito aos termos, suporte e encerramento da sessão, sem bloquear registros oficiais ou apagar dados.
- Registrar aceite por identidade autenticada no servidor (não em user_metadata editável ou localStorage), versão de cada documento, hash do texto aprovado e data/hora gerada no banco. Não marcar antecipadamente; três decisões explícitas. Histórico append-only com controle de acesso, RLS e retenção definida. Não coletar IP por padrão.
- Verificar aceite vigente em rotas de dados, APIs/RPCs e acesso direto via Supabase, não somente no layout. Separar aceite de autorização profissional e base legal do tratamento. Requerer novo aceite quando versão material mudar; disponibilizar cópia dos textos aceitos e política pública aprovada.
- Testar ausência de aceite, aceite parcial/recusa, conta existente, cadastro novo, login Google, versões antigas, revogação de sessão, acesso direto e tentativas de alteração do histórico. Revisar impactos em exportações, importações, administração e migrações. Não aplicar migração à produção até aprovação formal e testes isolados.

## Referências
- https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
- https://www.gov.br/anpd/pt-br/acesso-a-informacao/perguntas-frequentes
- https://sisaps.saude.gov.br/sistemas/esusaps/docs/manual/PEC/PEC_00_base_conceitual/

## Prévia
Rota /previa-termos. Simulação local sem autenticação ou coleta de dados, sem persistência e sem liberar acesso. Não é gate de segurança. Não incluir a prévia na versão de produção.
