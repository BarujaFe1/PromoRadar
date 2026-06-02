// src/lib/ingestion/ingestService.js
import { query, run, get } from '../db'
import { fetchChannelHistory } from './telegramClient'
import { extractAllLinks } from '../processor/parser'

// Ingestion lock state
export let isRunningBackground = false

export function getIngestionStatus() {
  return isRunningBackground
}

/**
 * Logs an operational system event in ingestion_events table.
 */
export async function logIngestionEvent(eventType, sourceId, rawMessageId, opportunityId, message, metadata = null) {
  try {
    await run(
      `INSERT INTO ingestion_events (event_type, source_id, raw_message_id, opportunity_id, message, metadata_json) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        eventType,
        sourceId,
        rawMessageId,
        opportunityId,
        message,
        metadata ? JSON.stringify(metadata) : null
      ]
    )
  } catch (err) {
    console.error("Failed to log ingestion event:", err)
  }
}

/**
 * Performs a complete backfill of messages for the last 24 hours 
 * across active sources (or a specific source).
 * Paginates backwards until the cutoff date.
 * 
 * @param {number|null} specificSourceId If supplied, runs only for this source
 */
export async function backfillLast24Hours(specificSourceId = null) {
  const alreadyRunning = isRunningBackground
  if (!alreadyRunning) {
    isRunningBackground = true
  }

  const result = {
    sourcesProcessed: 0,
    newMessagesCount: 0,
    errors: []
  }

  try {
    await logIngestionEvent(
      'backfill_24h_started', 
      null, 
      null, 
      null, 
      `Iniciando coleta e processamento das últimas 24h (UTC/GMT-0).`
    )

    const activeSources = specificSourceId 
      ? await query("SELECT * FROM sources WHERE id = ?", [specificSourceId])
      : await query("SELECT * FROM sources WHERE status = 'Ativa'")

    const now = new Date()
    const cutoffDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)

    for (const source of activeSources) {
      try {
        result.sourcesProcessed++
        await logIngestionEvent(
          'source_ingestion_started', 
          source.id, 
          null, 
          null, 
          `Coleta iniciada para a fonte: ${source.name} (${source.external_identifier})`
        )

        let offsetIndex = 0
        let offsetId = undefined
        const pageSize = 20
        let keepGoing = true
        let savedInChannel = 0
        let newestMsgId = source.last_message_id_seen || 0

        while (keepGoing) {
          const messages = await fetchChannelHistory(source.external_identifier, {
            limit: pageSize,
            offsetId,
            offsetIndex
          })
          if (!messages || messages.length === 0) {
            break
          }

          for (const msg of messages) {
            const msgDate = new Date(msg.original_timestamp)
            
            // Cutoff check: stop once we fetch messages older than 24h
            if (msgDate < cutoffDate) {
              keepGoing = false
              break
            }

            // Deduplication check
            const existing = await get(
              "SELECT id FROM raw_messages WHERE source_id = ? AND external_message_id = ?",
              [source.id, msg.external_message_id]
            )

            // Extract links and buttons
            const { allUrls, buttons } = extractAllLinks(msg.original_text, msg.raw_payload)

            if (!existing) {
              // Save Raw message
              const rawInsert = await run(
                `INSERT INTO raw_messages 
                 (source_id, external_message_id, original_text, original_timestamp, telegram_message_url, extracted_urls_json, extracted_buttons_json, raw_payload, processing_status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pendente')`,
                [
                  source.id,
                  msg.external_message_id,
                  msg.original_text,
                  msg.original_timestamp,
                  msg.telegram_message_url,
                  JSON.stringify(allUrls),
                  JSON.stringify(buttons),
                  msg.raw_payload
                ]
              )
              
              savedInChannel++
              result.newMessagesCount++
              
              const msgIdNum = parseInt(msg.external_message_id, 10)
              if (!isNaN(msgIdNum) && msgIdNum > newestMsgId) {
                newestMsgId = msgIdNum
              }
            } else {
              // Update metadata
              await run(
                `UPDATE raw_messages 
                 SET raw_payload = ?, extracted_urls_json = ?, extracted_buttons_json = ? 
                 WHERE id = ?`,
                [msg.raw_payload, JSON.stringify(allUrls), JSON.stringify(buttons), existing.id]
              )
            }
          }

          // Move offset cursor
          offsetIndex += messages.length
          const oldestMessage = messages[messages.length - 1]
          offsetId = oldestMessage.external_message_id
          
          // Safety throttle
          await new Promise(resolve => setTimeout(resolve, 50))

          // Avoid infinite loops in simulated mode
          if (offsetIndex >= 120) {
            break
          }
        }

        // Update metrics on sources table
        const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
        await run(
          `UPDATE sources 
           SET last_successful_ingestion_at = ?, last_checked_at = ?, last_error = NULL, 
               last_message_id_seen = ?, backfill_24h_last_run_at = ?, backfill_24h_message_count = ?,
               updated_at = CURRENT_TIMESTAMP 
           WHERE id = ?`,
          [nowStr, nowStr, newestMsgId, nowStr, savedInChannel, source.id]
        )

        await logIngestionEvent(
          'source_ingestion_completed', 
          source.id, 
          null, 
          null, 
          `Coleta bem-sucedida de ${source.name}. Novas mensagens gravadas: ${savedInChannel}.`
        )

      } catch (sourceError) {
        console.error(`Error ingesting source ${source.name}:`, sourceError)
        result.errors.push({ source: source.name, error: sourceError.message })

        const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19)
        await run(
          `UPDATE sources 
           SET last_error = ?, last_checked_at = ?, updated_at = CURRENT_TIMESTAMP 
           WHERE id = ?`,
          [sourceError.message, nowStr, source.id]
        )

        await logIngestionEvent(
          'source_ingestion_failed', 
          source.id, 
          null, 
          null, 
          `Erro na coleta de ${source.name}: ${sourceError.message}`
        )
      }
    }

    await logIngestionEvent(
      'backfill_24h_completed', 
      null, 
      null, 
      null, 
      `Backfill completo das últimas 24h finalizado. Total de novas mensagens gravadas: ${result.newMessagesCount}.`
    )

  } catch (error) {
    console.error("Global backfill error:", error)
    result.errors.push({ source: 'global', error: error.message })
    await logIngestionEvent(
      'backfill_24h_failed', 
      null, 
      null, 
      null, 
      `Falha crítica no backfill global das fontes: ${error.message}`
    )
  } finally {
    if (!alreadyRunning) {
      isRunningBackground = false
    }
  }

  return result
}

/**
 * Main wrapper called by manual action trigger.
 */
export async function runIngestion() {
  return backfillLast24Hours()
}

/**
 * Starts background daemon polling every 30 seconds.
 */
export function startBackgroundIngestion() {
  if (global.isIngestionWorkerStarted) {
    return
  }
  global.isIngestionWorkerStarted = true

  console.log("[PromoRadar Daemon] Inicializando worker de monitoramento em background (30s)...")
  
  // Run once immediately
  triggerAutomaticCycle()
  
  // Schedule
  setInterval(() => {
    triggerAutomaticCycle()
  }, 30000)
}

async function triggerAutomaticCycle() {
  if (isRunningBackground) {
    return
  }

  try {
    isRunningBackground = true
    
    // Ingest raw messages
    const ingestStats = await backfillLast24Hours()
    
    // Process opportunities
    const { runProcessing } = await import('../processor/processorService')
    const processStats = await runProcessing()
    
  } catch (error) {
    console.error("[PromoRadar Daemon] Falha crítica no ciclo de background:", error)
  } finally {
    isRunningBackground = false
  }
}
