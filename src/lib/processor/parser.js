// src/lib/processor/parser.js

/**
 * Extracts prices from Brazilian Portuguese promotion text
 * @param {string} text 
 * @returns {number|null}
 */
export function extractPrice(text) {
  if (!text) return null

  // Regex targeting standard Brazilian Currency structures: R$ 1.999,00 or R$ 199 or por 99,00
  const priceRegex = /(?:R\$\s*|por\s+R\$\s*|por\s+)(\d+(?:\.\d{3})*(?:,\d{2})?)/gi
  let match
  const prices = []

  while ((match = priceRegex.exec(text)) !== null) {
    let cleanVal = match[1]
    
    // If it has a comma, it has cents. Format: X.XXX,XX
    if (cleanVal.includes(',')) {
      cleanVal = cleanVal.replace(/\./g, '').replace(',', '.')
    } else {
      // If it doesn't have a comma, check if it has a single dot (e.g. 1.999) or none
      cleanVal = cleanVal.replace(/\./g, '')
    }

    const priceNum = parseFloat(cleanVal)
    if (!isNaN(priceNum) && priceNum > 0) {
      prices.push(priceNum)
    }
  }

  // If no prices found with indicators, look for any lone number format (e.g. 4199 or 3499,00)
  if (prices.length === 0) {
    const lonePriceRegex = /\b(\d{1,3}(?:\.\d{3})*,\d{2})\b|\b(\d{3,5})\b/g
    while ((match = lonePriceRegex.exec(text)) !== null) {
      let val = match[1] || match[2]
      if (val.includes(',')) {
        val = val.replace(/\./g, '').replace(',', '.')
      }
      const priceNum = parseFloat(val)
      if (!isNaN(priceNum) && priceNum > 5) { // ignore small numbers like 1, 2, 5
        prices.push(priceNum)
      }
    }
  }

  // Return the first valid price (usually the primary offer price)
  return prices.length > 0 ? prices[0] : null
}

/**
 * Extracts links/URLs from text
 * @param {string} text 
 * @returns {string[]}
 */
export function extractLinks(text) {
  if (!text) return []
  const urlRegex = /(https?:\/\/[^\s\n\r!]+)/gi
  const links = []
  let match
  while ((match = urlRegex.exec(text)) !== null) {
    links.push(match[1])
  }
  return links
}

/**
 * Detects store name based on text and links
 * @param {string} text 
 * @param {string} url 
 * @returns {string}
 */
export function detectStore(text, url = '') {
  const combined = `${text} ${url}`.toLowerCase()
  if (combined.includes('amazon.com')) return 'Amazon'
  if (combined.includes('kabum.com')) return 'Kabum'
  if (combined.includes('magazineluiza.com') || combined.includes('magalu')) return 'Magazine Luiza'
  if (combined.includes('casasbahia.com') || combined.includes('casas bahia')) return 'Casas Bahia'
  if (combined.includes('dell.com')) return 'Dell'
  if (combined.includes('samsung.com')) return 'Samsung'
  if (combined.includes('aliexpress.com') || combined.includes('aliexpress')) return 'AliExpress'
  if (combined.includes('shopee.com') || combined.includes('shopee')) return 'Shopee'
  return 'Varejista'
}

/**
 * Classifies product into a category based on keywords
 * @param {string} text 
 * @returns {string}
 */
export function detectCategory(text) {
  const t = text.toLowerCase()
  if (/\b(switch|playstation|xbox|console|game|games|jogos|gamer|gaming|teclado|mouse|headset)\b/i.test(t)) {
    return 'Games'
  }
  if (/\b(notebook|inspiron|vivobook|laptop|pc|computador|ryzen|core i7|intel|ssd|memoria ram|monitor)\b/i.test(t)) {
    return 'Informática'
  }
  if (/\b(iphone|galaxy|celular|smartphone|s23|s24|moto g|xiaomi|redmi)\b/i.test(t)) {
    return 'Smartphones'
  }
  if (/\b(tv|televisao|airfryer|fritadeira|geladeira|brastemp|mondial|fogao|microondas|lavadora|ar condicionado)\b/i.test(t)) {
    return 'Eletrodomésticos'
  }
  return 'Geral'
}

/**
 * Checks for promotional or anomaly keywords in text
 * @param {string} text 
 * @returns {{ hasPromo: boolean, hasAnomaly: boolean, matches: string[] }}
 */
export function detectKeywords(text, customAnomalyKeywords = null) {
  const t = text.toLowerCase()
  const promoKeywords = ['promoção', 'oferta', 'desconto', 'cupom', 'barato', 'menor preço', 'imperdível']
  const anomalyKeywords = customAnomalyKeywords || ['bug', 'erro', 'corram', 'preço errado', 'preço absurdo', 'antes que cancelem', 'corra']

  const matchedPromo = promoKeywords.filter(kw => t.includes(kw))
  const matchedAnomaly = anomalyKeywords.filter(kw => t.includes(kw))

  return {
    hasPromo: matchedPromo.length > 0,
    hasAnomaly: matchedAnomaly.length > 0,
    matches: [...matchedPromo, ...matchedAnomaly]
  }
}

/**
 * Extracts links from plain text, caption, entities and inline buttons.
 * 
 * @param {string} text Message body or caption
 * @param {string|object} rawPayload JSON string or parsed object representing Telegram Message payload
 * @returns {{ allUrls: string[], buttons: Array }} Extracted urls list and buttons list
 */
export function extractAllLinks(text, rawPayload) {
  const urls = new Set()
  const buttons = []

  // 1. Plain text URLs
  if (text) {
    const textUrls = extractLinks(text)
    textUrls.forEach(u => urls.add(u))
  }

  // 2. Parse payload if present
  if (rawPayload) {
    try {
      const payload = typeof rawPayload === 'string' ? JSON.parse(rawPayload) : rawPayload
      
      // Entities: text_link
      if (payload.entities && Array.isArray(payload.entities)) {
        payload.entities.forEach(ent => {
          if (ent.type === 'text_link' && ent.url) {
            urls.add(ent.url)
          }
        })
      }

      // Inline Keyboard Buttons
      if (payload.reply_markup && payload.reply_markup.inline_keyboard) {
        payload.reply_markup.inline_keyboard.forEach(row => {
          if (Array.isArray(row)) {
            row.forEach(btn => {
              if (btn.url) {
                urls.add(btn.url)
                buttons.push({ text: btn.text || '', url: btn.url })
              }
            })
          }
        })
      }
    } catch (e) {
      console.error("Error parsing raw_payload for link extraction:", e)
    }
  }

  return {
    allUrls: Array.from(urls),
    buttons
  }
}

/**
 * Heuristically selects the primary shopping offer link from extracted items.
 * Prioritizes buy buttons with commercial keywords, then store links, then fallbacks.
 * 
 * @param {string[]} allUrls List of all URLs extracted
 * @param {Array} buttons List of all inline buttons extracted
 * @returns {string|null} The chosen primary offer link
 */
export function selectPrimaryOfferLink(allUrls, buttons) {
  if (!allUrls || allUrls.length === 0) return null

  const purchaseKeywords = [
    'comprar', 'ver oferta', 'pegar promoção', 'aproveitar', 'ir para loja', 
    'abrir oferta', 'cupom', 'resgatar', 'acessar', 'oferta', 'link'
  ]

  // Priority 1: Inline buttons with purchase text keywords
  if (buttons && buttons.length > 0) {
    for (const btn of buttons) {
      const btnText = (btn.text || '').toLowerCase()
      if (purchaseKeywords.some(kw => btnText.includes(kw))) {
        if (isValidOfferLink(btn.url)) {
          return btn.url
        }
      }
    }
    // Fallback button
    for (const btn of buttons) {
      if (isValidOfferLink(btn.url)) {
        return btn.url
      }
    }
  }

  // Priority 2: Filter and seek commercial e-commerce stores in all URLs
  const validUrls = allUrls.filter(isValidOfferLink)
  if (validUrls.length === 0) {
    return null
  }

  const storeDomains = [
    'amazon.com', 'kabum.com', 'magazineluiza.com', 'magalu',
    'casasbahia.com', 'dell.com', 'samsung.com', 'aliexpress.com', 
    'shopee.com', 'mercadolivre.com'
  ]

  const storeLink = validUrls.find(url => 
    storeDomains.some(domain => url.toLowerCase().includes(domain))
  )
  
  if (storeLink) {
    return storeLink
  }

  // Priority 3: First valid link in message
  return validUrls[0]
}

/**
 * Validates whether a link is a target commerce offer (not internal Telegram or social).
 */
export function isValidOfferLink(url) {
  if (!url) return false
  const lower = url.toLowerCase()
  
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('mailto:')) {
    return false
  }

  // Exclude Telegram group links / permalinks / join links from being offer URLs
  if (lower.includes('t.me/') && (
    lower.includes('/c/') || 
    lower.includes('/joinchat/') || 
    /\/t\.me\/[a-zA-Z0-9_]+$/.test(url) || 
    lower.includes('t.me/addlist')
  )) {
    return false
  }

  // Exclude WhatsApp links
  if (lower.includes('wa.me') || lower.includes('api.whatsapp.com')) {
    return false
  }

  return true
}

/**
 * Safe link normalizer ensuring http/https protocols.
 */
export function normalizeAndValidateUrl(url) {
  if (!url) return null
  let cleanUrl = url.trim()
  
  if (!/^https?:\/\//i.test(cleanUrl)) {
    cleanUrl = 'https://' + cleanUrl
  }

  try {
    const parsed = new URL(cleanUrl)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    return cleanUrl
  } catch (e) {
    return null
  }
}

