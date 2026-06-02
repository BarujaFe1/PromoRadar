// src/pages/api/opportunities.js
import { query } from '../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const includeAll = req.query.all === 'true'
    let opportunities = []
    
    if (includeAll) {
      opportunities = await query(`
        SELECT 
          rm.id as raw_message_id, rm.original_text, rm.original_timestamp, rm.processing_status, rm.telegram_message_url, rm.extracted_urls_json, rm.extracted_buttons_json,
          o.id, o.title, o.normalized_product_name, o.current_price, o.previous_price, o.discount_percent, o.store, o.url, o.category, o.status, o.confidence_level, o.anomaly_score, o.is_possible_anomaly, o.duplicate_group_key, o.is_duplicate,
          s.name as source_name
        FROM raw_messages rm
        LEFT JOIN opportunities o ON o.raw_message_id = rm.id
        JOIN sources s ON rm.source_id = s.id
        ORDER BY rm.original_timestamp DESC
      `)
      
      // Map properties for unclassified messages to avoid null pointer errors in frontend
      opportunities.forEach(opp => {
        if (!opp.id) {
          opp.title = opp.original_text.split('\n')[0].substring(0, 50) || 'Mensagem Bruta'
          opp.current_price = 0
          opp.discount_percent = 0
          opp.store = 'Não classificada'
          opp.category = 'Não classificada'
          opp.status = 'Não classificada'
          opp.confidence_level = 'nenhuma'
          opp.is_possible_anomaly = 0
          opp.is_duplicate = 0
        }
      })
    } else {
      opportunities = await query(`
        SELECT o.*, rm.original_text, rm.original_timestamp, rm.extracted_urls_json, rm.extracted_buttons_json, s.name as source_name 
        FROM opportunities o 
        JOIN raw_messages rm ON o.raw_message_id = rm.id 
        JOIN sources s ON rm.source_id = s.id 
        ORDER BY o.created_at DESC
      `)
    }

    // Fetch classification reasons and timeline events for each opportunity
    for (const opp of opportunities) {
      if (opp.id) {
        const reasons = await query(
          "SELECT description FROM classification_reasons WHERE opportunity_id = ?",
          [opp.id]
        )
        opp.reasons = reasons.map(r => r.description)

        const events = await query(
          "SELECT * FROM opportunity_events WHERE opportunity_id = ? ORDER BY created_at ASC",
          [opp.id]
        )
        opp.events = events

        // Fetch related sources/messages for this duplicate group
        if (opp.duplicate_group_key) {
          const related = await query(
            `SELECT o.id, s.name as source_name, rm.original_timestamp, rm.telegram_message_url 
             FROM opportunities o 
             JOIN raw_messages rm ON o.raw_message_id = rm.id 
             JOIN sources s ON rm.source_id = s.id 
             WHERE o.duplicate_group_key = ?`,
            [opp.duplicate_group_key]
          )
          opp.related_sources = related
        } else {
          opp.related_sources = []
        }
      } else {
        opp.reasons = [`Mensagem bruta processada com status: ${opp.processing_status}`]
        opp.events = []
        opp.related_sources = []
      }
    }

    res.status(200).json({ success: true, opportunities })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
