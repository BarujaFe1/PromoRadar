# Arquitetura do Sistema (PromoRadar)

Este documento detalha a arquitetura técnica, fluxo de dados e entidades principais do **PromoRadar**, um sistema operacional de inteligência e monitoramento de oportunidades comerciais.

---

## 1. Visão Geral da Arquitetura

O PromoRadar é projetado seguindo uma arquitetura auto-contida de baixo acoplamento e alta rastreabilidade. A plataforma centraliza tanto a ingestão de dados brutos quanto o processamento e a interface do usuário em um único ecossistema.

```mermaid
graph TD
    Telegram[Canais / Grupos do Telegram] -->|Fetch History / Polling| IngestService[Serviço de Ingestão]
    IngestService -->|Persistência Bruta| RawMessages[(Tabela: raw_messages)]
    RawMessages -->|Aciona Processamento| ProcessorService[Serviço de Processamento]
    ProcessorService -->|Parser & Heurísticas| Parser[Módulo Parser]
    Parser -->|Identifica Ofertas| Opportunities[(Tabela: opportunities)]
    ProcessorService -->|Avalia Regras| AlertTriggers[(Tabela: alert_triggers)]
    
    %% Interface e Consumo
    Opportunities -->|Exibição Operacional| UI[Interface do Operador]
    AlertTriggers -->|Notificações Internas| UI
    Opportunities -->|Integração Externa| API[API REST JSON]
```

---

## 2. Fluxo de Dados Ponta a Ponta

O fluxo de processamento de um sinal de oferta no PromoRadar segue cinco etapas bem definidas:

1. **Ingestão (Coleta)**: O `IngestService` conecta-se a canais e grupos do Telegram (fontes de sinais), extrai o texto, botões inline, links e mídias das mensagens e as salva imediatamente na tabela `raw_messages` com o status de processamento `'pendente'`.
2. **Extração e Sanitização**: O processador síncrono lê as mensagens pendentes e executa parsers baseados em expressões regulares para identificar preços, classificar a categoria do produto de forma heurística, extrair todos os links disponíveis e selecionar a URL de compra principal.
3. **Deduplicação de Nível 2**: O processador calcula a chave única do grupo (`duplicate_group_key`) baseada no título, preço, loja e domínio do link. Se outra oportunidade com a mesma chave foi registrada nas últimas 24 horas, o novo registro é marcado como duplicado (`is_duplicate = 1`), impedindo alertas repetidos.
4. **Geração de Gatilhos de Alertas**: Se o sinal for uma oportunidade única (`is_duplicate = 0`), ele é avaliado pelas regras de monitoramento cadastradas no sistema (palavras-chave, categorias ou suspeitas de bug). Se houver correspondência, um alerta não lido é disparado na tabela `alert_triggers`.
5. **Auditoria e Interface**: A oportunidade é disponibilizada no Feed e nos painéis específicos da UI. Cada alteração de status feita pelo operador (como marcar uma oportunidade como "Confirmada Manualmente" ou "Falso Positivo") é registrada com suas respectivas observações na tabela de histórico operacional.

---

## 3. Entidades Principais do Banco de Dados (SQLite)

O banco de dados local `promoradar.db` armazena e correlaciona as seguintes tabelas e entidades:

### A. Fontes (`sources`)
Representa os canais e grupos do Telegram sob monitoramento ativo.
- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT): Nome de exibição da fonte.
- `type` (TEXT): Tipo da fonte (Canal ou Grupo Telegram).
- `external_identifier` (TEXT UNIQUE): Endereço `@identificador` ou link do canal.
- `status` (TEXT): Status cadastral do canal (Ativa ou Pausada).
- `last_ingested_at` (TEXT): Timestamp da última ingestão bem-sucedida.
- `last_error` (TEXT): Descrição do erro mais recente de rede ou acesso se houver.
- `last_message_id_seen` (INTEGER): Cursor ID do Telegram para paginação incremental.

### B. Sinais Brutos (`raw_messages`)
Armazena a cópia exata do sinal recebido do Telegram, garantindo a rastreabilidade total da evidência original.
- `id` (INTEGER PRIMARY KEY)
- `source_id` (INTEGER): Chave estrangeira para `sources`.
- `external_message_id` (TEXT): ID original da mensagem no chat do Telegram.
- `original_text` (TEXT): Texto bruto enviado pelo canal.
- `original_timestamp` (TEXT): Timestamp em que a mensagem foi postada no canal.
- `processing_status` (TEXT): Status do processamento (`'pendente'`, `'processado'` ou `'ruido'`).
- `telegram_message_url` (TEXT): Permalink para visualizar a mensagem no aplicativo do Telegram.
- `extracted_urls_json` (TEXT): Array JSON de todos os links detectados na mensagem.

### C. Oportunidades (`opportunities`)
Representa a oferta estruturada e normalizada após a análise das mensagens brutas.
- `id` (INTEGER PRIMARY KEY)
- `raw_message_id` (INTEGER): Chave estrangeira para `raw_messages`.
- `title` (TEXT): Título amigável extraído do sinal.
- `current_price` (REAL): Preço de venda atual detectado.
- `previous_price` (REAL): Preço de referência histórica.
- `discount_percent` (REAL): Queda percentual calculada ou declarada.
- `store` (TEXT): Nome da loja/varejista detectada (ex: Amazon, Kabum, Dell).
- `url` (TEXT): Link de oferta principal para o e-commerce.
- `category` (TEXT): Categoria heurística (Games, Informática, Smartphones, Eletrodomésticos, Geral).
- `status` (TEXT): Status de auditoria (Nova, Monitorando, Confirmada Manualmente, Falso Positivo, Expirada).
- `is_possible_anomaly` (INTEGER): Flag (0 ou 1) que indica se o desconto ou palavra-chave aponta para suspeita de bug de preço.
- `duplicate_group_key` (TEXT): Hash textual de deduplicação das últimas 24h.
- `is_duplicate` (INTEGER): Flag (0 ou 1) que sinaliza se a oportunidade é redundante.

### D. Regras de Alertas (`alert_rules`)
Regras de correspondência definidas pelo operador para monitorar ofertas de alto interesse.
- `id` (INTEGER PRIMARY KEY)
- `name` (TEXT): Nome da regra.
- `status` (TEXT): Status da regra (Ativo ou Inativo).
- `rule_type` (TEXT): Critério de avaliação (`'palavra_chave'`, `'categoria'` ou `'anomalia'`).
- `rule_config` (TEXT): Parâmetro a ser testado (ex: palavra "Inspiron" ou categoria "Informática").

### E. Disparos de Alertas (`alert_triggers`)
Registro histórico de regras acionadas por oportunidades únicas de interesse.
- `id` (INTEGER PRIMARY KEY)
- `alert_rule_id` (INTEGER): Chave estrangeira para `alert_rules`.
- `opportunity_id` (INTEGER): Chave estrangeira para `opportunities`.
- `is_read` (INTEGER): Flag de status de visualização (0 para Não Lido, 1 para Lido).
- `read_at` (TEXT): Timestamp em que o operador marcou o alerta como lido.
- `trigger_reason` (TEXT): Descrição textual do critério correspondido.

### F. Cupons (`coupons`)
Banco de dados local de cupons ativos de varejistas.
- `id` (INTEGER PRIMARY KEY)
- `code` (TEXT UNIQUE): Código do cupom.
- `store` (TEXT): Nome da loja à qual o cupom se aplica.
- `discount_value` (REAL): Valor nominal ou percentual do desconto.
- `discount_type` (TEXT): Tipo do desconto (`'percent'` ou `'fixed'`).
- `min_purchase` (REAL): Valor mínimo exigido no carrinho de compras.
- `status` (TEXT): Status do cupom (Ativo ou Inativo).

### G. Histórico de Eventos (`opportunity_events`)
Registra transições de status e anotações explicativas feitas manualmente pelos operadores.
- `id` (INTEGER PRIMARY KEY)
- `opportunity_id` (INTEGER): Referência à oportunidade auditada.
- `event_type` (TEXT): Tipo de transição (ex: criação, transição de status).
- `previous_value` (TEXT): Status anterior.
- `new_value` (TEXT): Novo status.
- `note` (TEXT): Justificativa do operador para a alteração.
- `created_at` (TEXT): Timestamp do evento.
