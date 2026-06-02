// src/pages/api/settings/reset.js
import { run } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    // Delete existing settings and insert default ones
    await run("DELETE FROM settings")
    await run("INSERT INTO settings (key, value) VALUES ('anomaly_threshold', '50')")
    await run("INSERT INTO settings (key, value) VALUES ('anomaly_keywords', 'bug, erro, corram, preço errado, preço absurdo, antes que cancelem, corra')")
    await run("INSERT INTO settings (key, value) VALUES ('polling_interval', '30')")
    await run("INSERT INTO settings (key, value) VALUES ('backfill_hours', '24')")
    await run("INSERT INTO settings (key, value) VALUES ('page_size', '20')")

    res.status(200).json({ success: true, message: 'Configurações restauradas para os padrões com sucesso.' })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
