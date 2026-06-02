// src/pages/api/ingest.js
import { runIngestion, getIngestionStatus } from '../../lib/ingestion/ingestService'
import { runProcessing } from '../../lib/processor/processorService'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  if (getIngestionStatus()) {
    return res.status(409).json({
      success: false,
      error: 'Ingestão já em andamento. Aguarde o término do ciclo atual.'
    })
  }

  try {
    // 1. Run raw message ingestion
    const ingestStats = await runIngestion()
    
    // 2. Immediately process pending signals into opportunities
    const processStats = await runProcessing()

    res.status(200).json({
      success: true,
      message: 'Ingestion and processing completed successfully',
      stats: {
        sourcesProcessed: ingestStats.sourcesProcessed,
        newMessagesCount: ingestStats.newMessagesCount,
        opportunitiesCreated: processStats.opportunitiesCreated,
        noisesCount: processStats.noisesCount,
        errors: ingestStats.errors
      }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
}
