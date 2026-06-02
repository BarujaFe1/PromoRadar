# Registro de Decisões do Projeto (Architectural Decision Records)

Este documento registra as principais decisões de arquitetura de software, design e produto tomadas durante o desenvolvimento do PromoRadar.

---

## 1. Escolha da Stack de Desenvolvimento do MVP

- **Data**: 2026-06-02
- **Decisão**: Utilizar Next.js (Pages Router) em JavaScript com SQLite para persistência e Vanilla CSS para o design system.
- **Motivo**: 
  - Centraliza o frontend (React) e a API backend (Node.js) em um único processo e repositório, simplificando a inicialização e execução local para o MVP.
  - O Pages Router oferece uma experiência estável, direta e com menor curva de complexidade em relação ao App Router para controle de estados de cliente-servidor clássicos.
  - O SQLite é leve, auto-contido e ideal para execução local, eliminando a necessidade de configurar servidores de banco de dados externos (como PostgreSQL ou MySQL) no setup inicial.
  - O Vanilla CSS cumpre a diretriz de não utilizar Tailwind por padrão, proporcionando total controle sobre variáveis de design e micro-interações sem adicionar dependências extras de compilação.
- **Alternativas consideradas**:
  - *Express.js (Backend) + React/Vite (Frontend) separados*: Excelente para escalabilidade, mas exige rodar dois processos separados e gerenciar CORS durante o desenvolvimento local.
  - *Next.js (App Router)*: Moderno, mas a distinção rígida entre Server/Client Components pode atrasar a prototipação rápida de estados dinâmicos (como modais, filtros e botões de revisão manual de status) e manipulação do SQLite em server-side sem hooks complexos.
- **Impacto**: Redução radical no tempo de inicialização do projeto e facilidade de reprodução pelo usuário. Toda a aplicação roda com `npm install` e `npm run dev`.

---

## 2. Testes de Integração e Parser com Node.js puro (sem dependências)

- **Data**: 2026-06-02
- **Decisão**: Criar um script de teste e verificação automatizado (`scripts/verify-flow.mjs`) usando o módulo nativo `assert` do Node.js, sem instalar frameworks adicionais (como Jest ou Mocha).
- **Motivo**:
  - Evita adicionar dependências pesadas e complexidade ao setup inicial do MVP, mantendo a instalação do projeto extremamente rápida e simples.
  - A execução direta via ESM nativo permite validar a lógica crítica de regex do parser de forma isolada, além de verificar conexões e queries do banco SQLite.
- **Impacto**: Garante que alterações em expressões regulares ou no banco de dados não quebrem o processamento de ofertas de forma silenciosa, oferecendo um comando rápido de feedback (`npm run test`).

---

## 3. Padrão de Linguagem Conservadora para Preços Anômalos

- **Data**: 2026-06-02
- **Decisão**: Utilizar termos estritamente neutros e conservadores no frontend e backend, substituindo qualquer confirmação automática de bug por "possível anomalia" ou "requer validação". O botão de validação manual na visualização de anomalias foi renomeado para "Confirmar Manualmente" em vez de "Confirmar como Bug Real".
- **Motivo**:
  - Evita induzir o operador a erros ou falsas certezas técnicas.
  - Alinha o sistema operacional com o princípio de que o PromoRadar é uma inteligência operacional baseada em probabilidades, delegando a decisão final de "bug real" exclusivamente ao julgamento humano do operador.
- **Impacto**: O operador assume a responsabilidade pelas classificações definitivas por meio de auditoria, registrando suas decisões de forma transparente na timeline de eventos da oportunidade.
