// src/pages/api/ingestion/events.js
import { query } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 100
    const events = await query(`
      SELECT ie.*, s.name as source_name 
      FROM ingestion_events ie
      LEFT JOIN sources s ON ie.source_id = s.id
      ORDER BY ie.created_at DESC
      LIMIT ?
    `, [limit])
    
    res.status(200).json({ success: true, events })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
