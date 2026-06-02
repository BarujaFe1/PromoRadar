<p align="center">
  <img src="./icon.png" alt="PromoRadar Logo" width="120" />
</p>

<h1 align="center">PromoRadar</h1>

<p align="center">
  <strong>Central Operacional de Oportunidades Comerciais e Monitoramento de Sinais</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-MVP-orange" alt="Status Badge" />
  <img src="https://img.shields.io/badge/Interface-Web_App-blue" alt="Interface Badge" />
  <img src="https://img.shields.io/badge/Theme-Dark_Premium-indigo" alt="Theme Badge" />
  <img src="https://img.shields.io/badge/Database-SQLite-lightgrey" alt="Database Badge" />
</p>

---

## 📖 O que é o PromoRadar?

O **PromoRadar** é uma plataforma web de inteligência e controle operacional para centralização e monitoramento de oportunidades comerciais. O sistema monitora de maneira contínua fluxos de mensagens de grupos e canais públicos do Telegram (tratando o Telegram estritamente como uma fonte de dados), sanitiza e classifica as mensagens em tempo real e consolida ofertas limpas, alertas e possíveis anomalias de preço em um painel operacional próprio de alta fidelidade e auditoria.

O objetivo do PromoRadar é **filtrar o ruído** de dezenas de canais de promoções concorrentes e organizá-los em uma operação produtiva, rastreável e auditável pelo operador.

---

## 🎯 O Problema que Resolve

1. **Excesso de Ruído e Spam**: Canais de promoções enviam centenas de mensagens por dia, misturando ofertas reais com bate-papos, anúncios e links repetidos.
2. **Duplicidade**: Vários canais postam o mesmo produto e preço ao mesmo tempo, poluindo a visualização e dificultando a triagem operacional.
3. **Links Quebrados ou Redirecionadores Obscuros**: A dificuldade de identificar e auditar o link real da loja devido ao uso de encurtadores de links acumulados.
4. **Falta de Histórico e Rastreabilidade**: Falta de uma linha do tempo auditável que registre o momento exato em que uma oferta foi postada em cada fonte e as transições de status decididas pelos operadores.
5. **Preços Anômalos (Suspeitas de Bug)**: A perda de ofertas com descontos excessivos (bugs) pela falta de um alerta probabilístico imediato e centralizado.

---

## 💡 A Solução Operacional

O PromoRadar introduz um pipeline estruturado de ponta a ponta:
*   **Ingestão Direta**: Coleta de mensagens brutas das últimas 24h paginadas e escaneamento constante via daemon em background.
*   **Deduplicação de Nível 2**: Consolidação de ofertas repetidas sob uma única oportunidade principal nas últimas 24 horas, indicando a lista completa de fontes que a divulgaram.
*   **Processamento & Classificação**: Separação de ruídos de sinais de compras, normalização de preços e categorias.
*   **Painel de Auditoria**: Interface Dark Premium própria e centralizada onde o operador pode alterar status, justificar escolhas e testar a conectividade das fontes.

---

## ⚙️ Funcionalidades Principais

*   **Painel Operacional (Dashboard)**: KPIs resumidos das últimas 24h, alerta visual para possíveis anomalias recentes sob análise e feed rápido de oportunidades únicas.
*   **Feed de Oportunidades**: Painel principal contendo ofertas estruturadas. Suporta filtragem por palavras-chave, varejistas, categorias e níveis de confiança, além do toggle **"Mostrar Duplicadas"** e sidebar de auditoria com a lista de **"Fontes Relacionadas"**.
*   **Análise de Preços Anômalos**: Seção dedicada para preços que apresentam quedas bruscas ou termos de urgência (linguagem neutra/probabilística) para confirmação ou descarte manual.
*   **Busca Avançada de Sinais**: Filtros complexos sobre mensagens brutas e oportunidades, permitindo buscar termos em links, status de processamento e data.
*   **Verificador de Cupons**: Calculadora de vantagens que avalia a lista de cupons de desconto ativos locais para indicar a melhor economia para o carrinho de compras do operador.
*   **Gerenciador de Alertas**: Criação de regras de monitoramento com controle de disparos não lidos e lidos.
*   **Histórico Geral de Auditoria**: Timeline global registrando cada ação tomada pelos operadores no sistema.
*   **Monitor de Saúde da Ingestão**: Painel de integridade técnica que exibe o tamanho das tabelas do SQLite, volume das últimas 24h e console de logs do worker em tempo real.
*   **Configurações Operacionais**: Controle do limiar de anomalias, tags de gatilho, intervalo de polling do daemon, tamanho da página de mensagens e janela de backfill.

---

## 🖥️ Interface (Screenshots)

Confira a interface do PromoRadar rodando com a estética Dark Premium (os arquivos devem ser configurados em [docs/screenshots.md](docs/screenshots.md)):

### Painel Operacional
![Painel Operacional](docs/images/dashboard.png)

### Feed de Oportunidades
![Feed de Oportunidades](docs/images/oportunidades.png)

### Análise de Preços Anômalos
![Análise de Preços Anômalos](docs/images/precos-anomalos.png)

### Busca Avançada
![Busca Avançada](docs/images/busca-avancada.png)

### Verificador de Cupons
![Verificador de Cupons](docs/images/verificador-cupons.png)

### Alertas Internos
![Alertas Internos](docs/images/alertas.png)

### Histórico Operacional
![Histórico Operacional](docs/images/historico.png)

### Fontes Monitoradas
![Fontes Monitoradas](docs/images/fontes-monitoradas.png)

### Saúde da Ingestão
![Saúde da Ingestão](docs/images/saude-ingestao.png)

### Configurações
![Configurações](docs/images/configuracoes.png)

---

## 🛠️ Tecnologias Utilizadas

*   **Core / Engine**: Javascript (Node.js v18+)
*   **Frontend / UI**: [Next.js (Pages Router)](https://nextjs.org/) + React
*   **Persistência (Banco de Dados)**: [SQLite](https://www.sqlite.org/) (via driver nativo `sqlite3` compilado para Node.js)
*   **Estilização (Design System)**: Vanilla CSS (Custom Properties / Variáveis HSL Premium em modo escuro nativo)
*   **Cliente Telegram**: GramJS (MTProto Protocol) / Fallback de simulação avançada local

---

## ⚡ Como Rodar o Projeto Localmente

### 1. Clonar e Instalar Dependências
```bash
npm install
```

### 2. Configurar Variáveis de Ambiente
Crie um arquivo `.env` na raiz do seu projeto com base no arquivo [.env.example](.env.example):
```bash
cp .env.example .env
```
*(Caso queira rodar o simulador avançado local sem precisar logar na API real do Telegram, você pode deixar as credenciais do `.env` com os valores padrão).*

### 3. Rodar em Modo de Desenvolvimento
```bash
npm run dev
```
Acesse a aplicação em [http://localhost:3000](http://localhost:3000).

### 4. Rodar Testes de Integração
Para validar os parsers de preços/links, banco SQLite local e a lógica de deduplicação das últimas 24h:
```bash
npm run test
```

---

## 🔗 Documentação Adicional

Para se aprofundar nos detalhes do sistema:
*   [Arquitetura do Sistema & Banco](docs/architecture.md)
*   [Pipeline de Ingestão do Telegram](docs/telegram-ingestion.md)
*   [Qualidade de Dados & Deduplicação](docs/data-quality.md)
*   [Endpoints da API REST JSON](docs/api.md)
*   [Roadmap de Próximas Versões](docs/roadmap.md)

---

## 👤 Autor

Desenvolvido por **[SEU NOME AQUI]**
*   LinkedIn: **[SEU LINKEDIN AQUI]**
*   GitHub: **[SEU GITHUB AQUI]**
*   E-mail: **[SEU E-MAIL AQUI]**
*   Portfólio: **[SEU PORTFÓLIO AQUI]**

---

## 📄 Licença

Licença a definir.
