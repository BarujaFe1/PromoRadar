# Documentação da API REST (PromoRadar)

O PromoRadar expõe seus sinais processados e configurações operacionais através de endpoints REST internos que retornam respostas formatadas em JSON. Esta API permite a integração do PromoRadar com sistemas externos, robôs de postagem secundários e ferramentas de monitoramento.

---

## 1. Endpoints de Oportunidades

### A. Obter Oportunidades Processadas
Retorna as oportunidades cadastradas no banco de dados, incluindo seus motivos de classificação, timeline de eventos e fontes de duplicidade relacionadas.

* **URL**: `/api/opportunities`
* **Método**: `GET`
* **Parâmetros de Consulta**:
  - `all` (opcional, boolean): Se definido como `true`, inclui no retorno mensagens brutas não classificados e ruídos (para fins de auditoria na busca avançada). Por padrão (`false`), retorna apenas oportunidades de compra válidas.
* **Exemplo de Resposta (JSON)**:
  ```json
  {
    "success": true,
    "opportunities": [
      {
        "id": 42,
        "raw_message_id": 128,
        "title": "Console PlayStation 5 Slim 1TB + 2 Jogos",
        "normalized_product_name": "Console PlayStation 5",
        "current_price": 3499.00,
        "previous_price": 4299.00,
        "discount_percent": 18,
        "store": "Amazon",
        "url": "https://amazon.com.br/dp/B08865",
        "category": "Games",
        "status": "Nova",
        "confidence_level": "alta",
        "anomaly_score": 0,
        "is_possible_anomaly": 0,
        "created_at": "2026-06-02 15:42:00",
        "updated_at": "2026-06-02 15:42:00",
        "offer_url_original": "https://amazon.com.br/dp/B08865",
        "offer_url_resolved": "https://amazon.com.br/dp/B08865",
        "offer_url_domain": "amazon.com.br",
        "telegram_message_url": "https://t.me/ofertasgamer/1001",
        "link_extraction_source": "message_text",
        "link_confidence": "alta",
        "link_validation_status": "valido",
        "duplicate_group_key": "consoleplaystation5slim1tb2jogos_amazon_3499.00_amazoncombr",
        "is_duplicate": 0,
        "source_name": "Canal OfertasGamer",
        "reasons": [
          "Preço normalizado detectado: R$ 3.499,00",
          "Link de e-commerce reconhecido: Amazon"
        ],
        "events": [
          {
            "id": 194,
            "opportunity_id": 42,
            "event_type": "criacao",
            "previous_value": null,
            "new_value": "Nova",
            "note": "Oportunidade classificada e criada automaticamente",
            "created_at": "2026-06-02 15:42:02"
          }
        ],
        "related_sources": [
          {
            "id": 42,
            "source_name": "Canal OfertasGamer",
            "original_timestamp": "2026-06-02 15:42:00",
            "telegram_message_url": "https://t.me/ofertasgamer/1001"
          }
        ]
      }
    ]
  }
  ```

---

## 2. Endpoints de Saúde e Status

### A. Obter Saúde do Banco de Dados e Métricas 24h
Fornece métricas de integridade das tabelas SQLite e o volume operacional da ingestão filtrado nas últimas 24 horas.

* **URL**: `/api/db-status`
* **Método**: `GET`
* **Exemplo de Resposta (JSON)**:
  ```json
  {
    "success": true,
    "database": "connected",
    "ingestion_active": true,
    "tables": {
      "sources": 32,
      "raw_messages": 3672,
      "opportunities": 4242,
      "classification_reasons": 8484,
      "opportunity_events": 4350,
      "alert_rules": 2,
      "alert_triggers": 12,
      "settings": 5,
      "coupons": 5,
      "ingestion_events": 142
    },
    "metrics": {
      "total_sources": 32,
      "active_sources": 30,
      "error_sources": 2,
      "error_sources_active": 1,
      "healthy_sources": 29,
      "last_backfill": "2026-06-02 22:14:06",
      "last_cycle": "2026-06-02 22:32:00",
      "collected_24h": 124,
      "processed_24h": 124,
      "total_raw_messages": 3672,
      "no_link_24h": 41,
      "with_link_24h": 83,
      "ruido_24h": 12,
      "opps_24h": 112,
      "opps_24h_unique": 78,
      "duplicates_24h": 34,
      "anomalies_active_unique": 3,
      "alerts_24h_unique": 4
    }
  }
  ```

---

## 3. Endpoints de Fontes Monitoradas

### A. Testar Conexão de Fonte
Aciona um teste de conexão HTTP determinístico contra a visualização pública do Telegram e atualiza a coluna `last_error` no banco.

* **URL**: `/api/sources/test`
* **Método**: `POST`
* **Corpo da Requisição (JSON)**:
  ```json
  {
    "id": 1,
    "external_identifier": "@ofertasgamer"
  }
  ```
* **Exemplo de Resposta (Sucesso)**:
  ```json
  {
    "success": true,
    "message": "Conexão ativa e estável."
  }
  ```
* **Exemplo de Resposta (Erro)**:
  ```json
  {
    "success": false,
    "error": "Canal público não encontrado (404)"
  }
  ```

---

## 4. Endpoints de Ajustes e Configurações

### A. Salvar Parâmetros Operacionais
Permite atualizar limiares de anomalias e parâmetros do daemon de coleta.

* **URL**: `/api/settings`
* **Método**: `POST` ou `PUT`
* **Corpo da Requisição (JSON)**:
  ```json
  {
    "anomaly_threshold": 50,
    "anomaly_keywords": "bug, erro, preço errado, corra",
    "polling_interval": 30,
    "backfill_hours": 24,
    "page_size": 20
  }
  ```
* **Exemplo de Resposta (JSON)**:
  ```json
  {
    "success": true,
    "message": "Configurações operacionais salvas com sucesso"
  }
  ```

### B. Restaurar Padrões de Fábrica
Deleta as chaves de configuração personalizadas na tabela `settings` e as restabelece para os valores iniciais recomendados.

* **URL**: `/api/settings/reset`
* **Método**: `POST`
* **Exemplo de Resposta (JSON)**:
  ```json
  {
    "success": true,
    "message": "Configurações restauradas para os padrões com sucesso."
  }
  ```

---

## 5. Endpoints de Alertas

### A. Marcar Alertas como Lidos
Muda o status de um trigger de alerta ou de todos de forma simultânea.

* **URL**: `/api/alerts/read`
* **Método**: `POST`
* **Corpo da Requisição (Individual)**:
  ```json
  {
    "triggerId": 14
  }
  ```
* **Corpo da Requisição (Em Massa)**:
  ```json
  {
    "all": true
  }
  ```
* **Exemplo de Resposta (JSON)**:
  ```json
  {
    "success": true,
    "message": "Todos os alertas marcados como lidos"
  }
  ```
