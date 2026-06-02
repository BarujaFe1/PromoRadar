# Qualidade de Dados e Deduplicação (PromoRadar)

Este documento detalha o sistema de qualidade de dados, deduplicação de nível 2 e cálculos de métricas operacionais do PromoRadar, visando garantir uma plataforma de auditoria precisa e livre de redundâncias.

---

## 1. Deduplicação de Nível 2 (Opportunities)

Quando múltiplos canais ou grupos do Telegram divulgam a mesma oferta promocional (mesmo produto, loja e preço), o PromoRadar agrupa esses sinais sob uma única oportunidade principal para evitar a poluição visual do feed e dos KPIs.

### A. Cálculo da Chave Única de Grupo (`duplicate_group_key`)
Para cada nova oportunidade identificada, o processador calcula uma chave de hash textual simplificada:
1. **Título Normalizado**: O título limpo (sem emojis e caracteres especiais) é convertido para minúsculas e todos os espaços e caracteres não-alfanuméricos são removidos (`[^a-z0-9]`).
2. **Loja Normalizada**: O nome da loja identificado é convertido para minúsculas e limpo de caracteres especiais.
3. **Preço Normalizado**: O preço atual é convertido para float com duas casas decimais fixas (ex: `1999.00`).
4. **Domínio da Oferta**: O domínio da URL principal resolvida (ex: `amazon.com.br`) é extraído, convertido para minúsculas e limpo.

Chave de Grupo resultante:
```text
{normalized_title}_{normalized_store}_{normalized_price}_{normalized_domain}
```
Exemplo:
- Mensagem original: `🔥 Notebook Gamer Dell G15 por R$ 3999,00 na Amazon!`
- Chave gerada: `notebookgamerdellg15_amazon_3999.00_amazoncombr`

### B. Lógica de Janela Rolante de 24 Horas
Ao inserir a oportunidade no banco de dados SQLite:
1. O processador busca por qualquer registro existente em `opportunities` que possua a mesma chave `duplicate_group_key` criada nas últimas **24 horas (janela UTC)**.
2. **Caso NÃO exista**: O registro é marcado como a oportunidade original daquele grupo (`is_duplicate = 0`). O motor de alertas avalia esta oportunidade normalmente.
3. **Caso JÁ exista**: A nova oportunidade é marcada como duplicada (`is_duplicate = 1`). A avaliação de regras de alertas é **suprimida** para este registro, impedindo notificações redundantes.
4. Um evento de timeline de tipo `duplicado_agrupado` é anexado ao histórico da oportunidade, e um log operacional de tipo `opportunity_duplicate_grouped` é gerado na tabela `ingestion_events` para auditoria técnica.

### C. Exibição e Auditoria no Frontend
- **Oportunidades Únicas**: Por padrão, o Feed exibe apenas oportunidades com `is_duplicate = 0`.
- **Mostrar Duplicadas**: O operador pode ativar a caixa de seleção "Mostrar Duplicadas" para exibir todos os registros brutos classificados.
- **Badge de Fontes**: As oportunidades que possuem duplicadas exibem um indicador dinâmico no card (ex: "Aparece em 3 fontes").
- **Seção "Fontes Relacionadas"**: No painel lateral de detalhes, todas as fontes (canais, timestamps de postagem e links permalinks originais do Telegram) que divulgaram a mesma oferta nas últimas 24h são listadas para auditoria cruzada.

---

## 2. Métricas Operacionais Padronizadas (Últimas 24h)

Para evitar distorções entre contagens acumuladas e o tráfego diário, as métricas da aplicação foram padronizadas para focar estritamente na janela de 24 horas:

- **Oportunidades Hoje (Únicas)** (`opps_24h_unique`): Quantidade de ofertas válidas e únicas (`is_duplicate = 0` e `is_possible_anomaly = 0`) capturadas no período das últimas 24 horas.
- **Anomalias Ativas (Únicas)** (`anomalies_active_unique`): Quantidade de desvios suspeitos de preços pendentes de revisão que são únicos (`is_possible_anomaly = 1` e `is_duplicate = 0`) e ainda estão com status `"Nova"`.
- **Alertas Recentes (24h)** (`alerts_24h_unique`): Quantidade de regras de alertas internos disparadas nas últimas 24 horas, agrupadas de forma distinta por oportunidade para representar o volume real de itens que acionaram notificações.
- **Falhas de Ingestão** (`error_sources_active`): Contagem de fontes com status cadastral `"Ativa"` que apresentaram erro operacional de conectividade (`last_error IS NOT NULL`).

---

## 3. Auditoria e Diagnósticos de Rede Reais

Para garantir a transparência da saúde operacional das coletas, o PromoRadar realiza testes determinísticos de conectividade ativa:

- **Ação "Testar Conexão"**: Realiza uma requisição real de rede (HTTP GET) para a pré-visualização pública do canal do Telegram (`https://t.me/s/<channel_id>`) com cabeçalho de User-Agent padrão e timeout rígido de 6 segundos.
- **Identificação de Canal Público**:
  - Se retornar HTTP `404`, define o status como `Falhando` com o erro "Canal público não encontrado (404)".
  - Se a resposta HTML contiver classes estruturais da página do Telegram (como `tgme_page` ou `tgme_page_extra`), o canal é validado como saudável e acessível, limpando qualquer erro anterior.
  - Se houver falha de rede ou timeout, o erro exato (ex: `Timeout 6000ms`) é persistido na tabela `sources` para que possa ser auditado pelo operador na tabela de saúde da ingestão.

---

## 4. Parâmetros Operacionais Avançados

O operador possui controle total sobre o comportamento do robô de ingestão por meio da aba **Configurações**:

1. **Intervalo de Polling Daemon (Polling Interval)**: Controla a periodicidade das varreduras automáticas em background realizadas pelo worker (de 5 a 3600 segundos).
2. **Janela de Backfill (Backfill Hours)**: Define a retroatividade em horas a ser varrida em loops de ingestão manual ou de reinicialização (de 1 a 168 horas).
3. **Tamanho da Página (Page Size)**: Controla a quantidade máxima de mensagens solicitadas por lote à API do Telegram em cada loop de paginação (de 5 a 100 mensagens).
4. **Restaurar Padrões**: Endpoint dedicado (`/api/settings/reset`) que limpa parâmetros customizados e restabelece a configuração inicial de fábrica no SQLite local de forma atômica.
