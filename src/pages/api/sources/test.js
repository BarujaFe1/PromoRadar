// src/pages/api/sources/test.js
import { run } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  const { id, external_identifier } = req.body
  if (!id || !external_identifier) {
    return res.status(400).json({ success: false, error: 'ID e identificador são obrigatórios' })
  }

  try {
    const cleanId = external_identifier.replace('https://t.me/s/', '').replace('https://t.me/', '').replace('@', '').trim()
    
    // Perform a real fetch to verify public availability
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 6000)
    
    const response = await fetch(`https://t.me/s/${cleanId}`, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    })
    
    clearTimeout(timeoutId)

    if (response.status === 404) {
      const errMsg = 'Canal público não encontrado (404)'
      await run("UPDATE sources SET last_error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [errMsg, id])
      return res.status(200).json({ success: false, error: errMsg })
    }

    const html = await response.text()
    if (html.includes('tgme_page_extra') || html.includes('View in Telegram') || html.includes('preview') || html.includes('tgme_page')) {
      // Channel is accessible and online!
      await run("UPDATE sources SET last_error = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [id])
      return res.status(200).json({ success: true, message: 'Conexão ativa e estável.' })
    } else {
      const errMsg = 'Canal inacessível ou privado'
      await run("UPDATE sources SET last_error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [errMsg, id])
      return res.status(200).json({ success: false, error: errMsg })
    }
  } catch (err) {
    const errMsg = err.name === 'AbortError' ? 'Erro de conexão (Timeout 6000ms)' : `Conexão falhou: ${err.message}`
    await run("UPDATE sources SET last_error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [errMsg, id])
    return res.status(200).json({ success: false, error: errMsg })
  }
}
