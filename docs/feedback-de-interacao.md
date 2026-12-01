# Feedback de interação

Controles semânticos (botões, links, tabs, menus, summary e labels associados) recebem resposta de tonalidade no pressionamento, inclusive em touch e teclado. A confirmação visual permanece por 180 ms após a ativação. Não bloqueia eventos, não dispara requisições, não altera estados de seleção, não anuncia sucesso e não substitui o estado de carregamento real. Controles desativados não recebem feedback. Controles personalizados podem optar por data-click-feedback; prefira semântica nativa e preserve foco visível. Sem dependências ou alterações de dados.

Conferência manual necessária: iPad/iPhone Safari, Android, desktop, teclado; navegação, filtros, menus, cards de ação, importação, formulários, cancelamento, estados desativados, estados de erro e carregamento. Não interpretar a tonalidade como confirmação de operação clínica. Testar controles com JS e sem JS e prefers-reduced-motion.
