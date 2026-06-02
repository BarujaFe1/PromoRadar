<div align="center">
  <img src="./icon.png" alt="PromoRadar Logo" width="120" height="120" />

  <h1>PromoRadar</h1>

  <p><strong>Central Operacional de Oportunidades Comerciais e Monitoramento de Sinais</strong></p>
  <p><strong>Operational Hub for Commercial Opportunities and Signal Monitoring</strong></p>

  <p>
    <a href="#pt-br">PT-BR</a> •
    <a href="#en">English</a> •
    <a href="#tecnologias--technologies">Tecnologias</a> •
    <a href="#como-rodar--how-to-run">Como rodar</a> •
    <a href="#documentação--documentation">Documentação</a> •
    <a href="#autor--author">Autor</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Status-MVP-orange.svg" alt="Status MVP" />
    <img src="https://img.shields.io/badge/Interface-Web%20App-blue.svg" alt="Interface Web App" />
    <img src="https://img.shields.io/badge/Theme-Dark%20Premium-indigo.svg" alt="Theme Dark Premium" />
    <img src="https://img.shields.io/badge/Database-SQLite-lightgrey.svg" alt="SQLite" />
    <img src="https://img.shields.io/badge/Node.js-18+-339933.svg?logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Next.js-Pages%20Router-000000.svg?logo=next.js&logoColor=white" alt="Next.js" />
  </p>
</div>

---

<a id="pt-br"></a>

## 🇧🇷 PT-BR

## 📖 Sobre o projeto

**PromoRadar** é uma plataforma web de inteligência comercial e controle operacional criada para centralizar, limpar, classificar e auditar oportunidades comerciais capturadas em fluxos públicos de mensagens.

O sistema monitora grupos e canais públicos do Telegram, tratando o Telegram estritamente como **fonte de dados**, sanitiza mensagens em tempo real, remove ruído operacional, identifica duplicidades, normaliza preços e consolida possíveis oportunidades em um painel próprio de alta fidelidade.

A proposta é transformar um volume caótico de mensagens promocionais em uma operação organizada, rastreável, auditável e pronta para tomada de decisão.

> **Objetivo:** filtrar ruído, detectar sinais comerciais relevantes e entregar ao operador uma visão limpa, priorizada e confiável das melhores oportunidades.

---

## 🎯 Problema que o PromoRadar resolve

Operações baseadas em canais de promoções sofrem com excesso de informação, repetição e baixa rastreabilidade. O **PromoRadar** foi pensado para resolver especialmente:

- **Ruído e spam:** centenas de mensagens por dia misturando ofertas reais, conversas, anúncios e links repetidos.
- **Duplicidade operacional:** o mesmo produto pode aparecer em vários canais ao mesmo tempo, poluindo a análise.
- **Links encurtados ou redirecionadores:** dificuldade para auditar a origem real da oferta.
- **Falta de histórico:** ausência de uma linha do tempo clara sobre quando uma oferta apareceu, em qual fonte e qual decisão foi tomada.
- **Suspeitas de bug de preço:** perda de oportunidades por falta de alerta imediato para quedas bruscas ou padrões anômalos.

---

## 💡 Solução operacional

O PromoRadar organiza o processo em um pipeline estruturado de ponta a ponta:

```mermaid
flowchart LR
    A[Telegram público] --> B[Ingestão]
    B --> C[Sanitização]
    C --> D[Classificação]
    D --> E[Deduplicação]
    E --> F[Análise de preço]
    F --> G[Painel operacional]
    G --> H[Auditoria e decisão]
```

### Principais etapas

- **Ingestão direta:** coleta mensagens recentes e mantém monitoramento contínuo por worker/daemon.
- **Sanitização:** remove ruído, limpa conteúdo e prepara os dados para análise.
- **Classificação:** separa sinais comerciais de mensagens irrelevantes.
- **Deduplicação em janela de 24h:** consolida ofertas repetidas em uma oportunidade principal.
- **Análise de preços anômalos:** destaca possíveis quedas incomuns para revisão manual.
- **Auditoria operacional:** registra alterações de status, justificativas e histórico de decisões.

---

## ✨ Funcionalidades

### 🧭 Painel operacional

- KPIs das últimas 24 horas.
- Alertas visuais para possíveis anomalias recentes.
- Feed rápido de oportunidades únicas.
- Visão geral da operação em estética **Dark Premium**.

### 🛒 Feed de oportunidades

- Lista estruturada de ofertas detectadas.
- Filtros por palavra-chave, varejista, categoria e confiança.
- Toggle para **mostrar ou ocultar duplicadas**.
- Sidebar com fontes relacionadas.
- Status operacional para triagem, aprovação ou descarte.

### 🚨 Análise de preços anômalos

- Identificação de possíveis bugs de preço.
- Linguagem probabilística e neutra para evitar decisões automáticas indevidas.
- Revisão manual obrigatória antes de qualquer ação.
- Histórico de confirmação ou descarte.

### 🔍 Busca avançada de sinais

- Pesquisa sobre mensagens brutas e oportunidades processadas.
- Filtros por links, termos, status, data, fonte e processamento.
- Ferramenta útil para auditoria, investigação e validação.

### 🎟️ Verificador de cupons

- Calculadora local de vantagem.
- Avaliação de cupons ativos.
- Indicação da melhor economia para o carrinho do operador.

### 🔔 Gerenciador de alertas

- Criação de regras internas de monitoramento.
- Controle de alertas lidos e não lidos.
- Apoio a rotinas operacionais recorrentes.

### 🧾 Histórico de auditoria

- Timeline global das ações tomadas.
- Registro de status, justificativas e decisões.
- Base para rastreabilidade e melhoria do processo.

### 🩺 Saúde da ingestão

- Monitoramento técnico das tabelas SQLite.
- Volume de mensagens das últimas 24 horas.
- Console de logs do worker em tempo real.
- Diagnóstico rápido de falhas de coleta.

### ⚙️ Configurações operacionais

- Limiar de anomalias.
- Tags e gatilhos de detecção.
- Intervalo de polling do daemon.
- Tamanho da página de mensagens.
- Janela de backfill.

---

## 🖥️ Interface

As imagens abaixo devem ser configuradas em `docs/images/` e documentadas em `docs/screenshots.md`.

| Tela | Caminho |
|---|---|
| Painel Operacional | `docs/images/dashboard.png` |
| Feed de Oportunidades | `docs/images/oportunidades.png` |
| Análise de Preços Anômalos | `docs/images/precos-anomalos.png` |
| Busca Avançada | `docs/images/busca-avancada.png` |
| Verificador de Cupons | `docs/images/verificador-cupons.png` |
| Alertas Internos | `docs/images/alertas.png` |
| Histórico Operacional | `docs/images/historico.png` |
| Fontes Monitoradas | `docs/images/fontes-monitoradas.png` |
| Saúde da Ingestão | `docs/images/saude-ingestao.png` |
| Configurações | `docs/images/configuracoes.png` |

```md
![Painel Operacional](docs/images/dashboard.png)
![Feed de Oportunidades](docs/images/oportunidades.png)
![Análise de Preços Anômalos](docs/images/precos-anomalos.png)
![Busca Avançada](docs/images/busca-avancada.png)
![Verificador de Cupons](docs/images/verificador-cupons.png)
![Alertas Internos](docs/images/alertas.png)
![Histórico Operacional](docs/images/historico.png)
![Fontes Monitoradas](docs/images/fontes-monitoradas.png)
![Saúde da Ingestão](docs/images/saude-ingestao.png)
![Configurações](docs/images/configuracoes.png)
```

---

<a id="en"></a>

## 🇺🇸 English

## 📖 About the project

**PromoRadar** is a commercial intelligence and operational control web platform designed to centralize, clean, classify and audit commercial opportunities captured from public message flows.

The system monitors public Telegram groups and channels, treating Telegram strictly as a **data source**, sanitizes messages in real time, removes operational noise, identifies duplicates, normalizes prices and consolidates potential opportunities into a dedicated high-fidelity dashboard.

The goal is to transform a chaotic stream of promotional messages into an organized, traceable, auditable and decision-ready operation.

> **Goal:** filter noise, detect relevant commercial signals and give the operator a clean, prioritized and reliable view of the best opportunities.

---

## 🎯 Problem solved by PromoRadar

Promotion-based operations often suffer from information overload, duplicated posts and poor traceability. **PromoRadar** is designed to solve:

- **Noise and spam:** hundreds of daily messages mixing real offers, chats, ads and repeated links.
- **Operational duplication:** the same product can appear across several channels at the same time.
- **Shortened or obscure redirects:** difficulty auditing the real destination behind a deal link.
- **Lack of history:** no clear timeline showing when an offer appeared, where it came from and what decision was made.
- **Potential price bugs:** missed opportunities caused by the absence of quick alerts for sharp price drops or anomalous patterns.

---

## 💡 Operational solution

PromoRadar structures the workflow as an end-to-end pipeline:

```mermaid
flowchart LR
    A[Public Telegram] --> B[Ingestion]
    B --> C[Sanitization]
    C --> D[Classification]
    D --> E[Deduplication]
    E --> F[Price analysis]
    F --> G[Operational dashboard]
    G --> H[Audit and decision]
```

### Main stages

- **Direct ingestion:** collects recent messages and keeps a continuous worker/daemon running.
- **Sanitization:** removes noise and prepares data for analysis.
- **Classification:** separates commercial signals from irrelevant messages.
- **24h-window deduplication:** consolidates repeated offers into a primary opportunity.
- **Anomalous price analysis:** highlights unusual drops for manual review.
- **Operational audit:** records status changes, justifications and decision history.

---

## ✨ Features

### 🧭 Operational dashboard

- 24-hour KPIs.
- Visual alerts for recent potential anomalies.
- Quick feed of unique opportunities.
- Dark Premium interface for high-density operations.

### 🛒 Opportunity feed

- Structured list of detected offers.
- Filters by keyword, retailer, category and confidence level.
- Toggle to show or hide duplicates.
- Sidebar with related sources.
- Operational statuses for triage, approval or rejection.

### 🚨 Anomalous price analysis

- Detection of potential price bugs.
- Neutral, probabilistic language to avoid unsafe automatic assumptions.
- Mandatory manual review before any action.
- Confirmation or rejection history.

### 🔍 Advanced signal search

- Search across raw messages and processed opportunities.
- Filters by links, terms, status, date, source and processing state.
- Useful for audit, investigation and validation.

### 🎟️ Coupon checker

- Local savings calculator.
- Active coupon evaluation.
- Suggestion of the best available discount for the operator's cart.

### 🔔 Alert manager

- Internal monitoring rules.
- Read and unread alert control.
- Support for recurring operational routines.

### 🧾 Audit history

- Global timeline of operator actions.
- Status, justification and decision tracking.
- Foundation for traceability and process improvement.

### 🩺 Ingestion health

- Technical monitoring of SQLite tables.
- Message volume over the last 24 hours.
- Real-time worker log console.
- Fast diagnosis of collection issues.

### ⚙️ Operational settings

- Anomaly threshold.
- Detection tags and triggers.
- Daemon polling interval.
- Message page size.
- Backfill window.

---

<a id="tecnologias--technologies"></a>

## 🚀 Tecnologias / Technologies

- **Core / Engine:** JavaScript, Node.js 18+
- **Frontend / UI:** Next.js Pages Router + React
- **Database / Persistence:** SQLite via native `sqlite3` driver for Node.js
- **Design System:** Vanilla CSS with custom properties and premium dark-mode HSL variables
- **Telegram Client:** GramJS / MTProto protocol
- **Local fallback:** advanced local simulation mode
- **Testing:** integration tests for parsers, SQLite persistence and 24h deduplication

---

## 📁 Estrutura do projeto / Project structure

```txt
promoradar/
├── docs/
│   ├── api.md
│   ├── architecture.md
│   ├── data-quality.md
│   ├── roadmap.md
│   ├── screenshots.md
│   ├── telegram-ingestion.md
│   └── images/
│       ├── dashboard.png
│       ├── oportunidades.png
│       ├── precos-anomalos.png
│       ├── busca-avancada.png
│       ├── verificador-cupons.png
│       ├── alertas.png
│       ├── historico.png
│       ├── fontes-monitoradas.png
│       ├── saude-ingestao.png
│       └── configuracoes.png
├── pages/
│   ├── api/
│   └── index.js
├── public/
│   └── icon.png
├── src/
│   ├── components/
│   ├── lib/
│   ├── services/
│   ├── workers/
│   └── styles/
├── .env.example
├── package.json
├── README.md
└── next.config.js
```

> Ajuste esta árvore conforme a estrutura real do seu repositório.

---

<a id="como-rodar--how-to-run"></a>

## ⚡ Como rodar / How to run

### Pré-requisitos / Requirements

- Node.js 18+
- npm, pnpm or yarn
- SQLite support in the local environment
- Telegram API credentials, if running with real ingestion
- Optional: local simulation mode for development without Telegram login

### 1. Instalar dependências / Install dependencies

```bash
npm install
```

### 2. Configurar ambiente / Configure environment

Crie um arquivo `.env` com base no exemplo:

Create a `.env` file based on the example:

```bash
cp .env.example .env
```

Exemplo:

```env
TELEGRAM_API_ID=your_api_id
TELEGRAM_API_HASH=your_api_hash
TELEGRAM_SESSION=
DATABASE_URL=file:./data/promoradar.sqlite
INGESTION_MODE=simulation
POLLING_INTERVAL_SECONDS=60
BACKFILL_HOURS=24
```

> Para rodar o simulador avançado local, mantenha `INGESTION_MODE=simulation` e use credenciais de exemplo quando aplicável.

### 3. Rodar em desenvolvimento / Run in development

```bash
npm run dev
```

Acesse:

```txt
http://localhost:3000
```

### 4. Rodar testes / Run tests

```bash
npm run test
```

Os testes devem validar parsers de preços e links, persistência SQLite local e lógica de deduplicação em janela de 24 horas.

---

## 🧪 Fluxo operacional recomendado / Recommended workflow

1. Configure as fontes públicas monitoradas.
2. Execute o backfill das últimas 24 horas.
3. Revise o feed de oportunidades.
4. Analise possíveis anomalias de preço.
5. Aprove, descarte ou marque oportunidades para acompanhamento.
6. Use o histórico de auditoria para revisar decisões.
7. Ajuste limiares e gatilhos conforme o comportamento real das fontes.

---

<a id="documentação--documentation"></a>

## 🔗 Documentação / Documentation

- [Arquitetura do Sistema & Banco](docs/architecture.md)
- [Pipeline de Ingestão do Telegram](docs/telegram-ingestion.md)
- [Qualidade de Dados & Deduplicação](docs/data-quality.md)
- [Endpoints da API REST JSON](docs/api.md)
- [Roadmap de Próximas Versões](docs/roadmap.md)
- [Screenshots e Interface](docs/screenshots.md)

---

## 🛡️ Segurança e boas práticas / Security and best practices

- Nunca commite `.env`, sessões Telegram, chaves, tokens ou credenciais.
- Use `.env.example` apenas com valores fictícios.
- Revise manualmente qualquer alerta de preço anômalo antes de tomar decisão.
- Trate fontes públicas como entrada de dados não confiável.
- Mantenha logs suficientes para auditoria, mas evite armazenar dados sensíveis desnecessários.
- Em produção, revise autenticação, permissões e política de retenção de dados.

---

## 🚧 Roadmap

- [ ] Autenticação de operadores
- [ ] Perfis de permissão por função
- [ ] Painel de fontes monitoradas com status por canal
- [ ] Exportação CSV/JSON das oportunidades
- [ ] Notificações externas por webhook
- [ ] Score de confiança por varejista
- [ ] Histórico de preço por produto
- [ ] Deploy com banco persistente externo
- [ ] Modo multiusuário
- [ ] API pública documentada por OpenAPI

---

<a id="autor--author"></a>

## 👤 Autor / Author

Desenvolvido por **BarujaFe**.

- **Portfólio / Portfolio:** [https://barujafe.vercel.app/](https://barujafe.vercel.app/)

---

## 📄 Licença / License

Licença a definir.

License to be defined.

---

<div align="center">
  <p><strong>PromoRadar</strong></p>
  <p>Menos ruído. Mais sinal. Mais controle operacional.</p>
  <p><em>Less noise. More signal. More operational control.</em></p>
</div>
