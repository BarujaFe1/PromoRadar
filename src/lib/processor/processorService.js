import { query, run, get } from '../db.js'
import { extractPrice, detectStore, detectCategory, detectKeywords, extractAllLinks, selectPrimaryOfferLink, normalizeAndValidateUrl } from './parser.js'

export async function runProcessing() {
  const result = {
    processedCount: 0,
    opportunitiesCreated: 0,
    noisesCount: 0
  }

  try {
    // Load configurations from settings table
    const settingsRows = await query("SELECT * FROM settings")
    const settings = {}
    settingsRows.forEach(row => {
      settings[row.key] = row.value
    })

    const customAnomalyKeywords = settings.anomaly_keywords 
      ? settings.anomaly_keywords.split(',').map(k => k.trim().toLowerCase()).filter(Boolean)
      : null
    const anomalyThreshold = settings.anomaly_threshold 
      ? parseInt(settings.anomaly_threshold, 10) 
      : 50

    // 1. Fetch pending messages
    const pendingMessages = await query("SELECT * FROM raw_messages WHERE processing_status = 'pendente'")
    
    for (const msg of pendingMessages) {
      result.processedCount++
      
      const text = msg.original_text
      const price = extractPrice(text)
      const { allUrls, buttons } = extractAllLinks(text, msg.raw_payload)
      const keywords = detectKeywords(text, customAnomalyKeywords)
      
      const offerUrl = selectPrimaryOfferLink(allUrls, buttons)
      const cleanOfferUrl = normalizeAndValidateUrl(offerUrl)
      
      // If we have a price OR a link, we process it as an Opportunity
      if (price || cleanOfferUrl) {
        // Extract a clean title from the first line
        let firstLine = text.split('\n')[0]
        // Clean emojis and weird characters from title
        let cleanTitle = firstLine.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '').trim()
        cleanTitle = cleanTitle.replace(/[^a-zA-Z0-9\sÀ-ÿ!+()'-]/g, '').trim()
        
        if (!cleanTitle || cleanTitle.length < 5) {
          cleanTitle = 'Oportunidade de Compra'
        }
        if (cleanTitle.length > 80) {
          cleanTitle = cleanTitle.substring(0, 80) + '...'
        }
        
        // Detect details
        const store = detectStore(text, cleanOfferUrl || '')
        const category = detectCategory(text)
        
        // Extract discount percent if present
        let discountPercent = 0
        const discountMatch = /(\d+)%\s*(?:off|desconto|desc)/i.exec(text)
        if (discountMatch) {
          discountPercent = parseInt(discountMatch[1], 10)
        }

        // Handle possible bug anomaly (conservatively)
        let isPossibleAnomaly = 0
        let anomalyScore = 0
        
        if (keywords.hasAnomaly) {
          isPossibleAnomaly = 1
          anomalyScore = 80 // High score for explicit keywords
        } else if (discountPercent >= anomalyThreshold) {
          isPossibleAnomaly = 1
          anomalyScore = 70 // Threshold based anomaly
        }

        // Estimate previous price if discount exists, or mock for anomalies
        let previousPrice = null
        if (price) {
          if (discountPercent > 0) {
            previousPrice = parseFloat((price / (1 - discountPercent / 100)).toFixed(2))
          } else if (isPossibleAnomaly === 1) {
            // Mock a higher reference price to validate anomaly on UI
            previousPrice = parseFloat((price * 3.5).toFixed(2))
            discountPercent = 71
          } else {
            // Standard small mock reference
            previousPrice = parseFloat((price * 1.15).toFixed(2))
            discountPercent = 13
          }
        }

        // Determine confidence level
        let confidenceLevel = 'media'
        if (price && cleanOfferUrl) {
          confidenceLevel = keywords.hasPromo ? 'alta' : 'media'
        } else {
          confidenceLevel = 'baixa'
        }

        const getDomainFromUrl = (link) => {
          if (!link) return ''
          try {
            const hostname = new URL(link).hostname
            return hostname.replace('www.', '')
          } catch (e) {
            return ''
          }
        }
        const offerDomain = getDomainFromUrl(cleanOfferUrl)
        // 2. Compute group key for level 2 deduplication
        const cleanTitleForGroup = cleanTitle.toLowerCase().replace(/[^a-z0-9]/g, '')
        const cleanStoreForGroup = store.toLowerCase().replace(/[^a-z0-9]/g, '')
        const cleanPriceForGroup = (price || 0).toFixed(2)
        const cleanDomainForGroup = offerDomain.toLowerCase().replace(/[^a-z0-9]/g, '')
        const duplicateGroupKey = `${cleanTitleForGroup}_${cleanStoreForGroup}_${cleanPriceForGroup}_${cleanDomainForGroup}`

        // Check if an identical active opportunity exists within the last 24 hours
        const existingOpp = await get(
          `SELECT id FROM opportunities 
           WHERE duplicate_group_key = ? 
             AND created_at >= datetime('now', '-24 hours') 
             AND is_duplicate = 0 LIMIT 1`,
          [duplicateGroupKey]
        )
        const isDuplicate = existingOpp ? 1 : 0

        // Insert into opportunities
        const oppInsert = await run(
          `INSERT INTO opportunities 
           (raw_message_id, title, normalized_product_name, current_price, previous_price, discount_percent, store, url, category, status, confidence_level, anomaly_score, is_possible_anomaly,
            offer_url_original, offer_url_resolved, offer_url_domain, telegram_message_url, link_extraction_source, link_confidence, link_validation_status,
            duplicate_group_key, is_duplicate)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Nova', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            msg.id, 
            cleanTitle, 
            cleanTitle.split(' por ')[0].substring(0, 50), 
            price || 0, 
            previousPrice, 
            discountPercent, 
            store, 
            cleanOfferUrl, 
            category, 
            confidenceLevel, 
            anomalyScore, 
            isPossibleAnomaly,
            offerUrl,
            cleanOfferUrl,
            offerDomain,
            msg.telegram_message_url,
            buttons.length > 0 ? 'inline_button' : 'message_text',
            cleanOfferUrl ? 'alta' : 'nenhum',
            cleanOfferUrl ? 'valido' : 'ausente',
            duplicateGroupKey,
            isDuplicate
          ]
        )
        
        const opportunityId = oppInsert.id
        result.opportunitiesCreated++

        // Save classification reasons
        if (price) {
          await run(
            "INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (?, 'price_detected', ?)",
            [opportunityId, `Preço normalizado detectado: R$ ${price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`]
          )
        } else {
          await run(
            "INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (?, 'low_information', 'Preço não identificado no texto original')",
            [opportunityId]
          )
        }

        if (cleanOfferUrl) {
          await run(
            "INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (?, 'link_detected', ?)",
            [opportunityId, `Link de e-commerce reconhecido: ${store}`]
          )
        } else {
          await run(
            "INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (?, 'low_information', 'Nenhum link ativo encontrado na mensagem')",
            [opportunityId]
          )
        }

        if (keywords.hasPromo) {
          await run(
            "INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (?, 'promotion_keyword', ?)",
            [opportunityId, `Termos promocionais identificados: ${keywords.matches.join(', ')}`]
          )
        }

        if (keywords.hasAnomaly) {
          await run(
            "INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (?, 'anomaly_keyword', ?)",
            [opportunityId, `Suspeita de bug ativada por termos de urgência: ${keywords.matches.join(', ')}`]
          )
        }

        // Save opportunity creation event
        await run(
          "INSERT INTO opportunity_events (opportunity_id, event_type, note) VALUES (?, 'criacao', ?)",
          [opportunityId, isPossibleAnomaly === 1 ? 'Oportunidade criada como suspeita de preço anômalo' : 'Oportunidade classificada e criada automaticamente']
        )

        if (isDuplicate === 1) {
          // Log grouping timeline event
          await run(
            "INSERT INTO opportunity_events (opportunity_id, event_type, note) VALUES (?, 'duplicado_agrupado', ?)",
            [opportunityId, `Oportunidade agrupada sob a chave de duplicidade: ${duplicateGroupKey}`]
          )
          
          // Log system ingestion event
          await run(
            `INSERT INTO ingestion_events (event_type, source_id, raw_message_id, opportunity_id, message) 
             VALUES ('opportunity_duplicate_grouped', ?, ?, ?, ?)`,
            [msg.source_id, msg.id, opportunityId, `Oportunidade duplicada em ${store} agrupada sob a chave ${duplicateGroupKey}.`]
          )
        } else {
          // Evaluate alert rules dynamically ONLY for unique (non-duplicate) opportunities
          const activeRules = await query("SELECT * FROM alert_rules WHERE status = 'Ativo'")
          for (const rule of activeRules) {
            let matches = false
            let reason = ''

            if (rule.rule_type === 'palavra_chave') {
              if (cleanTitle.toLowerCase().includes(rule.rule_config.toLowerCase()) || 
                  text.toLowerCase().includes(rule.rule_config.toLowerCase())) {
                matches = true
                reason = `Produto correspondente à palavra-chave "${rule.rule_config}"`
              }
            } else if (rule.rule_type === 'categoria') {
              if (category.toLowerCase() === rule.rule_config.toLowerCase()) {
                matches = true
                reason = `Produto correspondente à categoria "${rule.rule_config}"`
              }
            } else if (rule.rule_type === 'anomalia') {
              if (isPossibleAnomaly === 1) {
                matches = true
                reason = `Suspeita de bug de preço detectada (${discountPercent}% de desconto)`
              }
            }

            if (matches) {
              // Ensure we don't trigger the same alert rule for the same opportunity
              const existingTrigger = await get(
                "SELECT id FROM alert_triggers WHERE alert_rule_id = ? AND opportunity_id = ?",
                [rule.id, opportunityId]
              )
              if (!existingTrigger) {
                await run(
                  "INSERT INTO alert_triggers (alert_rule_id, opportunity_id, trigger_reason) VALUES (?, ?, ?)",
                  [rule.id, opportunityId, reason]
                )
                await run(
                  "UPDATE alert_rules SET last_triggered_at = CURRENT_TIMESTAMP WHERE id = ?",
                  [rule.id]
                )
              }
            }
          }
        }

        // Update raw message status to processado
        await run("UPDATE raw_messages SET processing_status = 'processado' WHERE id = ?", [msg.id])

      } else {
        // Classify as noise
        await run("UPDATE raw_messages SET processing_status = 'ruido' WHERE id = ?", [msg.id])
        result.noisesCount++
      }
    }
  } catch (error) {
    console.error("Error in processing service:", error)
  }

  return result
}
