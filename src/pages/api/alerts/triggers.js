// src/pages/api/alerts/triggers.js
import { query } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const triggers = await query(`
      SELECT at.*, ar.name as rule_name, o.title as opportunity_title, o.current_price, rm.original_timestamp 
      FROM alert_triggers at 
      JOIN alert_rules ar ON at.alert_rule_id = ar.id 
      JOIN opportunities o ON at.opportunity_id = o.id 
      JOIN raw_messages rm ON o.raw_message_id = rm.id
      ORDER BY at.triggered_at DESC
    `)
    
    res.status(200).json({ success: true, triggers })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
