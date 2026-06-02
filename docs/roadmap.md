# Roadmap do Projeto (PromoRadar)

Este roadmap lista as melhorias operacionais, técnicas e de arquitetura planejadas para as próximas versões do **PromoRadar**.

---

## Fase 1: Qualidade de Dados & Conectividade (Concluído)
*   **Deduplicação de Nível 2**: Implementação da chave de grupo `duplicate_group_key` e do flag `is_duplicate` para agrupar ofertas semelhantes nas últimas 24 horas.
*   **Status de Leitura de Alertas**: Adicionados campos para controle de visualização de disparos na tabela `alert_triggers`.
*   **Checagem Determinística de Conexão**: Substituição de testes simulados por chamadas HTTP ativas contra visualizações de chats públicos.
*   **Métricas Estritamente de 24h**: Separação no dashboard e nos painéis de saúde entre dados agregados do dia e o total histórico de banco.
*   **Configurações Estendidas**: Inputs dedicados para controle de polling, tamanho da página de paginação e janela de backfill.

---

## Fase 2: Segurança & Integrações (Curto Prazo)
*   **Autenticação de Operadores**:
    *   Criação de tela de Login com controle de sessão utilizando cookies JWT ou integração simplificada NextAuth para proteger a interface administrativa do operador.
*   **Exportação e Webhooks**:
    *   Adicionar botões para exportação dos dados de oportunidades e logs de auditoria em formatos CSV e JSON.
    *   Implementar suporte a Webhooks nas configurações para que sistemas externos recebam payloads em tempo real toda vez que uma oportunidade for classificada ou confirmada pelo operador.
*   **Notificações Desktop/Browser**:
    *   Suporte a notificações nativas de browser (Push Notifications) quando regras de alertas internos ativos forem acionadas.

---

## Fase 3: Classificação Semântica & Modelagem (Médio Prazo)
*   **Deduplicação Semântica (IA / NLP)**:
    *   Substituir a comparação estrita baseada em hashes de texto por embeddings de NLP locais (via Transformers leves no Node.js ou chamadas de API de NLP) para agrupar produtos cujos títulos contenham pequenas variações ortográficas ou nomenclaturas diferentes (ex: "Console PS5 Slim" vs "PlayStation 5 Slim 1TB").
*   **Histórico e Gráficos de Preços**:
    *   Salvar leituras recorrentes da mesma oferta no banco SQLite para renderizar na interface um gráfico de evolução de preço histórica daquele produto específico.
*   **Extração Robusta de Atributos**:
    *   Uso de processamento de texto estruturado para que o parser consiga separar modelo, cor, voltagem e especificações técnicas de forma autônoma.

---

## Fase 4: Infraestrutura & DevOps (Longo Prazo)
*   **Dockerização (Docker Compose)**:
    *   Disponibilizar arquivos de Dockerfile e Docker Compose para inicializar a aplicação, a persistência do banco SQLite e as tarefas de cron automatizadas em containers isolados.
*   **Migração para Banco Distribuído (PostgreSQL)**:
    *   Adicionar adaptador Prisma ou suporte direto para migração transparente do SQLite local para PostgreSQL visando operações de alto volume e múltiplos operadores concorrentes simultâneos.
