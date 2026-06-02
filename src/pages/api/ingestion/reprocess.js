// src/pages/api/ingestion/reprocess.js
import { backfillLast24Hours, getIngestionStatus } from '../../../lib/ingestion/ingestService'
import { runProcessing } from '../../../lib/processor/processorService'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  // Check if ingestion is currently running in background or by another request
  if (getIngestionStatus()) {
    return res.status(409).json({ 
      success: false, 
      error: 'Ingestão já em andamento. Aguarde o ciclo atual terminar.' 
    })
  }

  try {
    const { sourceId } = req.body
    if (!sourceId) {
      return res.status(400).json({ success: false, error: 'ID da fonte é obrigatório.' })
    }

    // 1. Run backfill for specific source
    const ingestStats = await backfillLast24Hours(parseInt(sourceId, 10))

    // 2. Process opportunities
    const processStats = await runProcessing()

    res.status(200).json({
      success: true,
      message: 'Reprocessamento concluído para a fonte.',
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
