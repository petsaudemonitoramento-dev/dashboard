# Simplificação do acompanhamento V4

- Exames e vacinas: situação em escolhas nativas de toque, datas conforme estado; campos adicionais recolhidos e preservados, sem apagar dados nem preencher datas automaticamente. Identidade da dose preservada; confirmação de esquema anterior exige fonte. Orientações e resumo dos esquemas continuam acessíveis.
- Conferir: botão com estado imediato e estado real de navegação Next.js; rolagem ao item respeita cabeçalho.
- Campos de data: dimensões e grids responsivos, incluindo Safari.
- Sem mudanças em RPC, modelo de dados ou critérios clínicos. Testar no iPad e verificar que alteração de situação não descarta datas, observações ou doses antigas. A observação clínica usa os mesmos quatro campos JSON de dados_extras que a RPC de listagem autorizada, com seleção explícita e filtro do profissional. Sem ampliação de acesso. Validar no perfil autenticado.
