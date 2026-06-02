// src/pages/api/alerts.js
import { query, run } from '../../lib/db'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const alerts = await query("SELECT * FROM alert_rules ORDER BY id DESC")
      res.status(200).json({ success: true, alerts })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'POST') {
    try {
      const { name, rule_type, rule_config } = req.body

      if (!name || !rule_type || !rule_config) {
        return res.status(400).json({ success: false, error: 'Name, rule type and configuration are required' })
      }

      await run(
        "INSERT INTO alert_rules (name, rule_type, rule_config) VALUES (?, ?, ?)",
        [name, rule_type, rule_config]
      )

      res.status(201).json({ success: true, message: 'Alert rule created successfully' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'PUT') {
    try {
      const { id, status } = req.body
      if (!id || !status) {
        return res.status(400).json({ success: false, error: 'ID and status are required' })
      }
      await run("UPDATE alert_rules SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [status, id])
      res.status(200).json({ success: true, message: 'Status do alerta atualizado com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.query
      if (!id) {
        return res.status(400).json({ success: false, error: 'ID is required' })
      }
      await run("DELETE FROM alert_rules WHERE id = ?", [id])
      await run("DELETE FROM alert_triggers WHERE alert_rule_id = ?", [id])
      res.status(200).json({ success: true, message: 'Regra de alerta excluída com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else {
    res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }
}
