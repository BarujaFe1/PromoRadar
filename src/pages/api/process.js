// src/pages/api/process.js
import { runProcessing } from '../../lib/processor/processorService'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const stats = await runProcessing()
    res.status(200).json({
      success: true,
      message: 'Processing completed successfully',
      stats
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
}
