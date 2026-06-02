# Guia de Screenshots (PromoRadar)

Este arquivo gerencia os caminhos e legendas das capturas de tela do PromoRadar no repositório. O operador/desenvolvedor deve colocar as imagens na pasta `docs/images/` com os nomes exatos listados abaixo para que sejam renderizadas corretamente no `README.md`.

> [!TIP]
> Algumas capturas de tela prévias foram geradas pelo assistente local e estão disponíveis na pasta de artefatos da conversa (`C:/Users/BarujaFe/.gemini/antigravity-ide/brain/8dd64ef6-cd92-4364-a57c-16e705bbba8e/`). Você pode copiá-las e renomeá-las para os nomes correspondentes listados abaixo.

---

## Mapeamento das Capturas de Tela

| Arquivo Esperado | Descrição da Tela / Funcionalidade | Status | Imagem de Origem Sugerida |
| :--- | :--- | :--- | :--- |
| `dashboard.png` | **Painel Operacional**: Visão geral dos KPIs operacionais das últimas 24h, feed de mensagens recentes e alerta de suspeita de bug em destaque. | Pendente | `media__1780433492999.png` |
| `oportunidades.png` | **Feed de Oportunidades**: Visualização de ofertas classificadas, toggle para mostrar duplicadas e painel lateral com timeline e fontes relacionadas. | Pendente | `media__1780433532632.png` |
| `precos-anomalos.png`| **Análise de Preços Anômalos**: Painel com desvios de preços expressivos e termos de suspeita com opções de confirmação manual. | Pendente | *A tirar print* |
| `busca-avancada.png` | **Busca Avançada**: Filtros múltiplos de sinais brutos por preço, categoria, status de processamento, loja e termo na URL. | Pendente | *A tirar print* |
| `verificador-cupons.png`| **Verificador de Cupons**: Calculadora de cupons ativos por loja para indicar a melhor economia para o carrinho de compras. | Pendente | `media__1780433532666.png` |
| `alertas.png` | **Gerenciador de Alertas**: Regras de monitoramento ativas e histórico de disparos subdivididos em Lidos e Não Lidos. | Pendente | *A tirar print* |
| `historico.png` | **Histórico Geral**: Timeline de auditoria operacional global mostrando transições de status e comentários do operador. | Pendente | *A tirar print* |
| `fontes-monitoradas.png`| **Fontes Monitoradas**: Tabela de canais e grupos cadastrados com botão de testar conexão determinístico. | Pendente | *A tirar print* |
| `saude-ingestao.png` | **Saúde da Ingestão**: Monitoramento do fluxo de ingestão, contadores de 24h e console de logs do worker em tempo real. | Pendente | `media__1780433532639.png` |
| `configuracoes.png` | **Ajustes Gerais**: Ajustes de limiares de anomalias, palavras-chave e parâmetros do daemon de polling/backfill. | Pendente | `media__1780433532652.png` |

---

## Como Adicionar as Imagens
1. Tire capturas de tela da interface do PromoRadar rodando localmente no seu navegador.
2. Salve as imagens no formato **PNG** e com os nomes da tabela acima.
3. Coloque-as dentro do diretório `/docs/images/` na raiz do projeto.
4. Mude o status acima de `Pendente` para `Adicionada`.
5. Faça o commit e envie as alterações para o seu repositório no GitHub para atualizar o README.
