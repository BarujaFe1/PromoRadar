// src/pages/api/sources.js
import { query, run } from '../../lib/db'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const sources = await query(`
        SELECT s.*, 
          (SELECT COUNT(*) FROM raw_messages rm WHERE rm.source_id = s.id AND rm.ingested_at >= datetime('now', '-24 hours')) as messages_24h_count,
          (SELECT COUNT(*) FROM opportunities o JOIN raw_messages rm ON o.raw_message_id = rm.id WHERE rm.source_id = s.id AND o.created_at >= datetime('now', '-24 hours')) as opps_24h_count
        FROM sources s
        ORDER BY s.name ASC
      `)
      res.status(200).json({ success: true, sources })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'POST') {
    try {
      const { name, type, external_identifier } = req.body
      
      if (!name || !type || !external_identifier) {
        return res.status(400).json({ success: false, error: 'Name, type and external identifier are required' })
      }

      await run(
        "INSERT INTO sources (name, type, external_identifier) VALUES (?, ?, ?)",
        [name, type, external_identifier]
      )

      res.status(201).json({ success: true, message: 'Source registered successfully' })
    } catch (error) {
      if (error.message.includes('UNIQUE')) {
        res.status(400).json({ success: false, error: 'A source with this identifier already exists' })
      } else {
        res.status(500).json({ success: false, error: error.message })
      }
    }
  } else if (req.method === 'PUT') {
    try {
      const { id, status, name, type, external_identifier, last_error } = req.body
      if (!id) {
        return res.status(400).json({ success: false, error: 'ID is required' })
      }
      
      if (status !== undefined) {
        await run("UPDATE sources SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [status, id])
      } else if (last_error !== undefined) {
        await run("UPDATE sources SET last_error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [last_error, id])
      } else {
        await run(
          "UPDATE sources SET name = ?, type = ?, external_identifier = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
          [name, type, external_identifier, id]
        )
      }
      res.status(200).json({ success: true, message: 'Fonte atualizada com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.query
      if (!id) {
        return res.status(400).json({ success: false, error: 'ID is required' })
      }
      await run("DELETE FROM sources WHERE id = ?", [id])
      res.status(200).json({ success: true, message: 'Fonte monitorada excluída com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else {
    res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }
}
