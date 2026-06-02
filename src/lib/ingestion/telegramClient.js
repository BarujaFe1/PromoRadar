// src/lib/ingestion/telegramClient.js

// We will attempt to dynamically import gramjs if API_ID and API_HASH are set.
// Otherwise, we will fall back to our advanced paginated simulator.

let client = null

export async function getTelegramClient() {
  if (process.env.TELEGRAM_API_ID && process.env.TELEGRAM_API_HASH) {
    try {
      const pkgName = 'telegram'
      const sessionPkgName = 'telegram/sessions'
      const { TelegramClient } = await import(pkgName)
      const { StringSession } = await import(sessionPkgName)
      
      const session = new StringSession(process.env.TELEGRAM_SESSION || "")
      client = new TelegramClient(session, parseInt(process.env.TELEGRAM_API_ID), process.env.TELEGRAM_API_HASH, {
        connectionRetries: 5,
      })
      await client.connect()
      return client
    } catch (err) {
      console.warn("Could not initialize real Telegram Client. Falling back to simulator.", err)
      return null
    }
  }
  return null
}

/**
 * Fetches historical messages from a channel/group.
 * Supports pagination via 'optionsOrOffset' (which can be a number or an options object).
 * 
 * @param {string} sourceIdentifier Channel username (e.g. '@promotom')
 * @param {number|object} optionsOrOffset Index offset or options object containing limit, offsetId, offsetIndex
 * @param {number} limit Page size (if optionsOrOffset is a number)
 * @returns {Promise<Array>} List of messages
 */
export async function fetchChannelHistory(sourceIdentifier, optionsOrOffset = 0, limit = 50) {
  let offsetId = undefined
  let offsetIndex = 0
  let pageSize = limit

  if (typeof optionsOrOffset === 'object' && optionsOrOffset !== null) {
    pageSize = optionsOrOffset.limit !== undefined ? optionsOrOffset.limit : 50
    offsetId = optionsOrOffset.offsetId
    offsetIndex = optionsOrOffset.offsetIndex !== undefined ? optionsOrOffset.offsetIndex : 0
  } else {
    offsetIndex = optionsOrOffset
    offsetId = optionsOrOffset > 0 ? optionsOrOffset.toString() : undefined
  }

  // 1. Try real client first if configured
  const realClient = await getTelegramClient()
  if (realClient) {
    try {
      const cleanId = sourceIdentifier.replace('https://t.me/s/', '').replace('https://t.me/', '').replace('@', '')
      const entity = await realClient.getEntity(cleanId)
      
      // Fetch history paginated
      const messages = await realClient.getMessages(entity, {
        limit: pageSize,
        offsetId: offsetId ? parseInt(offsetId, 10) : undefined
      })
      
      return messages.map(m => {
        return {
          external_message_id: m.id.toString(),
          original_text: m.message || m.caption || "",
          original_timestamp: new Date(m.date * 1000).toISOString(),
          telegram_message_url: `https://t.me/${cleanId}/${m.id}`,
          raw_payload: JSON.stringify({
            id: m.id,
            date: m.date,
            message: m.message,
            caption: m.caption,
            entities: m.entities,
            reply_markup: m.replyMarkup
          })
        }
      })
    } catch (err) {
      console.error(`Failed fetching real Telegram history for ${sourceIdentifier}:`, err)
      // fall back to simulator
    }
  }
  
  // 2. Otherwise fall back to simulated history
  return getMockHistory(sourceIdentifier, offsetIndex, pageSize)
}

/**
 * Deterministically generates a paginated history of 120 messages 
 * stretching up to 30 hours in the past for each source.
 */
function getMockHistory(sourceIdentifier, offset = 0, limit = 50) {
  const now = new Date()
  const messages = []
  
  // 120 messages at 15-minute intervals = 30 hours total history
  const totalCount = 120
  const cleanId = sourceIdentifier.replace('https://t.me/', '').replace('@', '')
  
  const isGamer = cleanId.toLowerCase().includes('gamer') || cleanId.toLowerCase().includes('hardware') || cleanId.toLowerCase().includes('computador')
  const isBaby = cleanId.toLowerCase().includes('baby')
  const isChina = cleanId.toLowerCase().includes('china') || cleanId.toLowerCase().includes('aliexpress') || cleanId.toLowerCase().includes('cupom')
  
  for (let i = 0; i < totalCount; i++) {
    // Generate simulated message ID in descending order (newer messages have higher IDs)
    const msgId = 800000 - i
    const msgDate = new Date(now.getTime() - i * 15 * 60 * 1000) // 15-minute steps backwards
    
    let text = ''
    let entities = []
    let reply_markup = null
    let store = 'Varejista'
    let category = 'Geral'
    let price = null
    
    // Deteministic selection based on index modulo 10
    const typeMod = i % 10
    
    if (typeMod === 0) {
      // Chat noise message (no price, no link)
      text = `Olá! Alguém sabe dizer se as ofertas desse canal ${sourceIdentifier} chegam rápido? Comprei um item semana passada.`
    } else if (typeMod === 1) {
      // Promotion with inline buy button
      text = isGamer 
        ? `🔥 MOUSE GAMER PRO EM OFERTA! 🔥\n\nMouse Logitech G502 Hero Sensor 25.6K DPI com pesos reguláveis e 11 botões programáveis.\n\nMenor preço de sempre, aproveitem antes que o estoque acabe!`
        : `Fritadeira Elétrica Airfryer Mondial Family 4 Litros por um preço especial!\n\nSuper prática para a cozinha, corra para aproveitar!`
      
      store = isGamer ? 'Kabum' : 'Amazon'
      category = isGamer ? 'Games' : 'Eletrodomésticos'
      price = isGamer ? 189.90 : 249.00
      
      reply_markup = {
        inline_keyboard: [
          [
            { 
              text: '🛒 COMPRAR NA LOJA', 
              url: isGamer ? 'https://kabum.com.br/mouse-logitech-g502-hero' : 'https://amazon.com.br/airfryer-mondial-family' 
            }
          ]
        ]
      }
    } else if (typeMod === 2) {
      // Extreme Anomaly Bug Pricing
      text = isGamer
        ? `🚨 ATENÇÃO CORRE QUE É BUG DE PREÇO! 🚨\n\nNotebook Gamer Dell G15 Ryzen 5 8GB 512GB SSD RTX 3050 por R$ 499,00 à vista!!\n\nPreço de tabela R$ 4.599,00! Tentem comprar antes que cancelem!`
        : `🚨 PREÇO ABSURDO! CORRAM QUE É BUG! 🚨\n\nGeladeira Brastemp Frost Free Duplex 375 Litros por apenas R$ 299,00!!\n\nCorram para o link!`
      
      store = isGamer ? 'Dell' : 'Casas Bahia'
      category = isGamer ? 'Informática' : 'Eletrodomésticos'
      price = isGamer ? 499.00 : 299.00
      
      reply_markup = {
        inline_keyboard: [
          [
            { 
              text: '👉 COMPRAR AGORA', 
              url: isGamer ? 'https://dell.com.br/notebook-g15-rtx-bug' : 'https://casasbahia.com.br/geladeira-brastemp-375l' 
            }
          ]
        ]
      }
    } else if (typeMod === 3) {
      // Text link entities (Markdown style links)
      const linkUrl = isChina ? 'https://aliexpress.com/item/100500999.html' : 'https://magazineluiza.com.br/smartphone-galaxy-s23'
      const linkText = isChina ? 'Clique aqui para pegar a oferta' : 'Comprar Galaxy S23'
      
      text = isChina
        ? `Fone de Ouvido Anker Soundcore Life Q30 com Cancelamento Ativo de Ruído.\n\nPreço imperdível com envio internacional! [${linkText}]. Cupom de desconto no checkout.`
        : `Smartphone Samsung Galaxy S23 5G 128GB Tela 6.1" 8GB RAM Câmera Tripla.\n\nPor R$ 2.899,00 no Pix!\n\nLink direto da promoção: [${linkText}] usando o cupom S23VIP.`
      
      store = isChina ? 'AliExpress' : 'Magazine Luiza'
      category = 'Smartphones'
      price = isChina ? 349.00 : 2899.00
      
      entities = [
        {
          type: 'text_link',
          offset: text.indexOf(`[${linkText}]`),
          length: linkText.length + 2,
          url: linkUrl
        }
      ]
    } else if (typeMod === 4) {
      // Plain text url links
      text = isBaby
        ? `Fralda Pampers Confort Sec Mega G com 120 Unidades.\n\nPor R$ 99,90 no boleto bancário.\n\nLink: https://amazon.com.br/fraldas-pampers-sec-mega\nCupom ativo: PAMPERS10`
        : `Console PlayStation 5 Slim 1TB com 2 jogos inclusos por apenas R$ 3.499,00 à vista!\n\nLink de compra: https://amazon.com.br/ps5-slim-bundle-2jogos`
      
      store = 'Amazon'
      category = isBaby ? 'Geral' : 'Games'
      price = isBaby ? 99.90 : 3499.00
    } else if (typeMod === 5) {
      // Media caption message
      text = `[PROMOÇÃO DE HOJE] Smart TV LG 55" 4K UHD ThinQ AI com HDR e comando de voz por R$ 2.199,00 em até 10x sem juros!\n\nPegue no site da Magalu: https://magazineluiza.com.br/smart-tv-lg-55-4k\nUse o cupom: TVLG10`
      store = 'Magazine Luiza'
      category = 'Eletrodomésticos'
      price = 2199.00
    } else if (typeMod === 6) {
      // Multiple link options
      text = `Oportunidades do Dia na Dell!\n\n1. Notebook Dell Inspiron 15 por R$ 2.999,00: https://dell.com.br/inspiron-15-intel\n\n2. Notebook Gamer Dell G15 Ryzen por R$ 4.199,00: https://dell.com.br/g15-rtx3050\n\nAproveite o cupom NOTEGAME10 no carrinho!`
      store = 'Dell'
      category = 'Informática'
      price = 2999.00
    } else if (typeMod === 7) {
      // Shopee / AliExpress links
      text = `Smartphone Xiaomi Redmi Note 13 4G 128GB por R$ 999,00!!\n\nCompre na Shopee com frete grátis: https://shopee.com.br/xiaomi-redmi-note13-128gb\nEnvio imediato nacional.`
      store = 'Shopee'
      category = 'Smartphones'
      price = 999.00
    } else if (typeMod === 8) {
      // Message without link
      text = `Console Nintendo Switch Lite Coral por apenas R$ 990,00 em até 10x nas Lojas Físicas da Magazine Luiza!`
      store = 'Magazine Luiza'
      category = 'Games'
      price = 990.00
    } else {
      // Message without price
      text = `Confira toda a linha de acessórios e monitores Dell em promoção essa semana: https://dell.com.br/monitores-acessorios`
      store = 'Dell'
      category = 'Informática'
    }
    
    const telegramMessageUrl = `https://t.me/${cleanId}/${msgId}`
    
    messages.push({
      external_message_id: msgId.toString(),
      original_text: text,
      original_timestamp: msgDate.toISOString(),
      telegram_message_url: telegramMessageUrl,
      raw_payload: JSON.stringify({
        id: msgId,
        date: Math.floor(msgDate.getTime() / 1000),
        message: text,
        entities: entities.length > 0 ? entities : undefined,
        reply_markup: reply_markup || undefined
      })
    })
  }
  
  // Return the slice
  return messages.slice(offset, offset + limit)
}
