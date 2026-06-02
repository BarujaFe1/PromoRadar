# Ingestão de Sinais do Telegram (PromoRadar)

O PromoRadar trata canais e grupos do Telegram estritamente como **fontes de sinais**. O Telegram funciona puramente como um canal de dados (inputs não estruturados), enquanto toda a visualização, filtragem, monitoramento e tomada de decisões operacionais ocorrem de maneira centralizada e segura dentro da interface web do **PromoRadar**.

---

## 1. Funcionamento da Ingestão

O pipeline de coleta de dados do PromoRadar é robusto e possui mecanismos de fallback para desenvolvimento:

```mermaid
sequenceDiagram
    participant UI as Interface Operador
    participant Backend as IngestService (API)
    participant Client as Telegram Client (MTProto / Mock)
    participant DB as SQLite (promoradar.db)

    UI->>Backend: Solicita Ingestão (Ingerir Sinais / Reprocessar 24h)
    Backend->>Client: fetchChannelHistory(options)
    alt Credenciais Reais no .env (TELEGRAM_API_ID / HASH)
        Client->>Telegram API: Conexão real via MTProto (GramJS)
        Telegram API-->>Client: Lista de mensagens paginadas
    else Sem Credenciais
        Client->>Simulator: Ativa fallbacks de simulação avançada
        Simulator-->>Client: Mensagens realistas geradas localmente
    end
    Client-->>Backend: Mensagens brutas
    Backend->>DB: Salva novas mensagens em raw_messages
    Backend->>DB: Processa e categoriza em opportunities e alert_triggers
    Backend-->>UI: Retorna Relatório de Ingestão
```

### A. Backfill das últimas 24 Horas
Durante a execução de um ciclo de ingestão manual (clique em "Ingerir Sinais" ou "Reprocessar 24h") ou pelo daemon em segundo plano:
1. O robô conecta-se a cada uma das fontes ativas configuradas no banco.
2. O histórico de mensagens é solicitado em ordem decrescente (do mais recente para o mais antigo).
3. A data original de cada sinal é comparada com a data limite de corte (`now - 24h` em UTC).
4. O loop de paginação retrocede de maneira dinâmica, requisitando novas páginas.
5. O processamento daquela fonte é interrompido imediatamente assim que a primeira mensagem com data de criação anterior às últimas 24h é encontrada.

### B. Daemon Polling (Atualização Constante)
Para garantir que o operador receba alertas rapidamente:
- Um daemon em background é inicializado na inicialização do servidor.
- O daemon realiza varreduras automáticas incrementais nas fontes a cada **30 segundos** (ou no intervalo de polling configurado na tela de Ajustes).
- Para evitar conflito e garantir a atomicidade do banco de dados, o daemon utiliza um mutex (`isRunningBackground`). Se o operador clicar no botão "Ingerir Sinais" enquanto o daemon estiver trabalhando (ou vice-versa), a chamada manual aguarda ou é abortada graciosamente indicando conflito.

---

## 2. Preservação de Links e Conexão de Fontes

### A. Rastreabilidade de Links
Diferente de agregadores simples que geram links curtos ou redirecionadores proprietários, o PromoRadar preserva a fidelidade dos dados de origem:
- **`offer_url_original`**: A URL exata de e-commerce ou redirecionador comercial original extraída do texto ou botões inline da mensagem.
- **`telegram_message_url`**: Permalink direto apontando para a mensagem original (ex: `https://t.me/nome_do_canal/12345`). Isso permite que o operador abra a mensagem no aplicativo do Telegram em um clique para auditar fotos ou contexto que o processador textual não consiga ler.

### B. Teste de Conexão Real
Para garantir que as fontes cadastradas estão públicas e operacionais, a aba de **Saúde da Ingestão** e a de **Fontes Monitoradas** contam com um testador de conexão de rede determinístico:
- Faz uma chamada de rede (`fetch`) real para a página de visualização pública do Telegram: `https://t.me/s/<external_identifier>`.
- O sistema aguarda até 6 segundos. Se houver timeout ou erro `404` (Chat não encontrado), a fonte é sinalizada com status operacional de "Falhando" e o erro exato é registrado na coluna `last_error` no banco SQLite para auditoria imediata.

---

## 3. Limitações Conhecidas do Canal de Ingestão

Embora o sistema seja resiliente, existem limitações inerentes às integrações com a infraestrutura do Telegram:

1. **Rate Limits (Limites de Requisição)**: A API do Telegram (MTProto) impõe limites rigorosos de requisição por segundo. O PromoRadar implementa um throttle curto de `50ms` entre páginas de mensagens para mitigar bloqueios temporários (`FLOOD_WAIT`).
2. **Canais e Grupos Privados**: A visualização pública por fetch HTTP (`t.me/s/`) só funciona para canais e grupos públicos. Para fontes privadas, o teste de conexão real reportará falha ("Canal inacessível ou privado") e a ingestão real exigirá o login MTProto (`TELEGRAM_SESSION`) da conta que já possua convite ativo nessas fontes.
3. **Renovação de Sessão**: Quando configurado via MTProto real, a string de sessão (`TELEGRAM_SESSION`) pode expirar após períodos longos de inatividade ou caso a conta mude de senha, exigindo uma nova autenticação do operador.
