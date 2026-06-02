// src/pages/api/settings.js
import { query, run } from '../../lib/db'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const rows = await query("SELECT * FROM settings")
      const settings = {}
      rows.forEach(row => {
        settings[row.key] = row.value
      })
      res.status(200).json({ success: true, settings })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'POST' || req.method === 'PUT') {
    try {
      const { anomaly_threshold, anomaly_keywords, polling_interval, backfill_hours, page_size } = req.body

      if (anomaly_threshold !== undefined) {
        const thresholdVal = parseInt(anomaly_threshold, 10)
        if (isNaN(thresholdVal) || thresholdVal < 1 || thresholdVal > 99) {
          return res.status(400).json({ success: false, error: 'O limiar de desconto deve ser um número entre 1% e 99%' })
        }
        await run("INSERT OR REPLACE INTO settings (key, value) VALUES ('anomaly_threshold', ?)", [thresholdVal.toString()])
      }

      if (anomaly_keywords !== undefined) {
        const keywordsClean = anomaly_keywords.toString().trim()
        await run("INSERT OR REPLACE INTO settings (key, value) VALUES ('anomaly_keywords', ?)", [keywordsClean])
      }

      if (polling_interval !== undefined) {
        const pollingVal = parseInt(polling_interval, 10)
        if (isNaN(pollingVal) || pollingVal < 5 || pollingVal > 3600) {
          return res.status(400).json({ success: false, error: 'O intervalo de polling deve ser entre 5 e 3600 segundos' })
        }
        await run("INSERT OR REPLACE INTO settings (key, value) VALUES ('polling_interval', ?)", [pollingVal.toString()])
      }

      if (backfill_hours !== undefined) {
        const backfillVal = parseInt(backfill_hours, 10)
        if (isNaN(backfillVal) || backfillVal < 1 || backfillVal > 168) {
          return res.status(400).json({ success: false, error: 'A janela de backfill deve ser entre 1 e 168 horas' })
        }
        await run("INSERT OR REPLACE INTO settings (key, value) VALUES ('backfill_hours', ?)", [backfillVal.toString()])
      }

      if (page_size !== undefined) {
        const pageSizeVal = parseInt(page_size, 10)
        if (isNaN(pageSizeVal) || pageSizeVal < 5 || pageSizeVal > 100) {
          return res.status(400).json({ success: false, error: 'O tamanho da página deve ser entre 5 e 100 mensagens' })
        }
        await run("INSERT OR REPLACE INTO settings (key, value) VALUES ('page_size', ?)", [pageSizeVal.toString()])
      }

      res.status(200).json({ success: true, message: 'Configurações operacionais salvas com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else {
    res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }
}
