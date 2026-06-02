// src/pages/api/history.js
import { query } from '../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const events = await query(`
      SELECT oe.*, o.title as opportunity_title 
      FROM opportunity_events oe 
      JOIN opportunities o ON oe.opportunity_id = o.id 
      ORDER BY oe.created_at DESC
    `)
    
    res.status(200).json({ success: true, events })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
