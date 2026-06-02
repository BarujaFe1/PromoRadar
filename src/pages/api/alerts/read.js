// src/pages/api/alerts/read.js
import { run } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const { triggerId, all } = req.body

    if (all) {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
      await run("UPDATE alert_triggers SET is_read = 1, read_at = ? WHERE is_read = 0", [nowStr])
      return res.status(200).json({ success: true, message: 'Todos os alertas marcados como lidos' })
    }

    if (!triggerId) {
      return res.status(400).json({ success: false, error: 'triggerId é obrigatório' })
    }

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
    await run("UPDATE alert_triggers SET is_read = 1, read_at = ? WHERE id = ?", [nowStr, triggerId])
    res.status(200).json({ success: true, message: 'Alerta marcado como lido' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
