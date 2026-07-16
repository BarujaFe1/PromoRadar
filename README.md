<div align="center">
  <img src="./icon.png" alt="PromoRadar Logo" width="120" height="120" />

  <h1>PromoRadar</h1>

  <p><strong>Hub operacional de oportunidades comerciais e monitoramento de sinais (MVP local).</strong></p>
  <p><strong>Operational hub for commercial opportunities and signal monitoring (local MVP).</strong></p>

  <p>
    <a href="#pt-br">PT-BR</a>
     · 
    <a href="#english">English</a>
     · 
    <a href="#stack">Stack</a>
     · 
    <a href="#architecture">Architecture</a>
     · 
    <a href="#quick-start">Quick Start</a>
     · 
    <a href="#author">Author</a>
  </p>

  <p>
    <img alt="Next.js-14" src="https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
    <img alt="SQLite" src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />
    <img alt="Status-MVP" src="https://img.shields.io/badge/Status-MVP-F59E0B?style=for-the-badge" />
  </p>

  <p>
    <a href="https://github.com/BarujaFe1/PromoRadar"><strong>Repo</strong></a>
     · 
    <a href="https://barujafe.vercel.app/"><strong>Portfolio</strong></a>
     · 
    <a href="https://www.linkedin.com/in/barujafe/"><strong>LinkedIn</strong></a>
  </p>
</div>


> **MVP notice:** local Next.js (Pages Router) + SQLite app. No public homepage/demo configured. Ingestion may involve Telegram-related client code — use only with **accounts/APIs you are authorized** to automate; do not abuse unofficial scraping.

---

## PT-BR

### Visão geral
O **PromoRadar** é um MVP de central operacional: ingestão de sinais, processamento/parse, feed de oportunidades, alertas, cupons, histórico e saúde de ingestão — com APIs em `pages/api/*` e SQLite.

### Problema
Oportunidades comerciais chegam espalhadas em canais barulhentos; falta um cockpit local para triagem, alerta e auditoria leve.

### Para quem
Operadores que querem um **MVP local** de monitoramento de promoções/sinais (não um SaaS enterprise).

### Funcionalidades (conforme código)
- Painel / feed de oportunidades
- Rotas API: opportunities, alerts, coupons, sources, ingest, process, history, settings, db-status
- Camadas `lib/ingestion` + `lib/processor` + SQLite
- Verificador de cupons e gerenciador de alertas (UI MVP)

### Escopo e limites (honestos)
- MVP local — **sem** demo Vercel no homepage
- Licença ainda “a definir” no README legado (sem `LICENSE` no root)
- Integrações de canal exigem credenciais próprias e uso autorizado

---

## English

### Overview
**PromoRadar** is an operational MVP: signal ingest, parse/process, opportunity feed, alerts, coupons, history and ingestion health — via `pages/api/*` and SQLite.

### Problem
Commercial opportunities arrive scattered across noisy channels; a local triage/alert/audit cockpit is missing.

### Who it is for
Operators who want a **local MVP** for promo/signal monitoring (not enterprise SaaS).

### Features (as implemented)
- Opportunities dashboard/feed
- API routes: opportunities, alerts, coupons, sources, ingest, process, history, settings, db-status
- `lib/ingestion` + `lib/processor` + SQLite
- Coupon checker and alert manager (MVP UI)

### Scope and honest limits
- Local MVP — **no** Vercel homepage demo
- License still “to be defined” (no root `LICENSE` in clone)
- Channel integrations need your own credentials and authorized use

---

## Stack

| Layer | Technology |
|---|---|
| Web | Next.js 14 (Pages Router), React 18 |
| Data | SQLite (`sqlite3`) |
| Ingest | Node services under `src/lib` |

---

## Architecture

```txt
src/pages          UI + API routes
src/lib/ingestion  ingest services
src/lib/processor  parsers / processing
```

---

## Quick Start

```bash
cp .env.example .env
npm install
npm run dev
```

---

## Technical decisions

- **SQLite + API routes** for a single-process MVP
- Separate **ingest vs process** modules for clearer ops debugging
- Keep secrets in `.env` (never commit sessions/tokens)

---

## Roadmap

- Decide/add SPDX license file
- Harden auth for admin settings
- Optional hosted demo with synthetic signals only

---

## Author

**Felipe Alirio Baruja** — data / product / full-stack portfolio.

- Portfolio: [https://barujafe.vercel.app/](https://barujafe.vercel.app/)
- GitHub: [https://github.com/BarujaFe1](https://github.com/BarujaFe1)
- LinkedIn: [https://www.linkedin.com/in/barujafe/](https://www.linkedin.com/in/barujafe/)


## License

License to be defined — no `LICENSE` file in this repository yet.
