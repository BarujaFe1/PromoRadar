import { get, query } from '../../lib/db'
import { getIngestionStatus } from '../../lib/ingestion/ingestService'

export default async function handler(req, res) {
  try {
    const tables = [
      'sources',
      'raw_messages',
      'opportunities',
      'classification_reasons',
      'opportunity_events',
      'alert_rules',
      'alert_triggers',
      'settings',
      'coupons',
      'ingestion_events'
    ]

    const status = {}

    for (const table of tables) {
      const row = await get(`SELECT COUNT(*) as count FROM ${table}`)
      status[table] = row ? row.count : 0
    }

    // Advanced operational metrics for "Saúde da Ingestão" and Dashboard
    const total_sources = await get("SELECT COUNT(*) as count FROM sources")
    const active_sources = await get("SELECT COUNT(*) as count FROM sources WHERE status = 'Ativa'")
    const error_sources = await get("SELECT COUNT(*) as count FROM sources WHERE last_error IS NOT NULL")
    const error_sources_active = await get("SELECT COUNT(*) as count FROM sources WHERE last_error IS NOT NULL AND status = 'Ativa'")
    const healthy_sources = await get("SELECT COUNT(*) as count FROM sources WHERE status = 'Ativa' AND last_error IS NULL")
    
    const last_backfill_row = await get("SELECT created_at FROM ingestion_events WHERE event_type = 'backfill_24h_completed' ORDER BY id DESC LIMIT 1")
    const last_cycle_row = await get("SELECT created_at FROM ingestion_events ORDER BY id DESC LIMIT 1")
    
    // Raw messages
    const collected_24h = await get("SELECT COUNT(*) as count FROM raw_messages WHERE ingested_at >= datetime('now', '-24 hours')")
    const processed_24h = await get("SELECT COUNT(*) as count FROM raw_messages WHERE processing_status != 'pendente' AND ingested_at >= datetime('now', '-24 hours')")
    const total_raw_messages = await get("SELECT COUNT(*) as count FROM raw_messages")
    const no_link_24h = await get("SELECT COUNT(*) as count FROM raw_messages WHERE (extracted_urls_json IS NULL OR extracted_urls_json = '[]' OR extracted_urls_json = '') AND ingested_at >= datetime('now', '-24 hours')")
    const with_link_24h = await get("SELECT COUNT(*) as count FROM raw_messages WHERE (extracted_urls_json IS NOT NULL AND extracted_urls_json != '[]' AND extracted_urls_json != '') AND ingested_at >= datetime('now', '-24 hours')")
    const ruido_24h = await get("SELECT COUNT(*) as count FROM raw_messages WHERE processing_status = 'ruido' AND ingested_at >= datetime('now', '-24 hours')")

    // Opportunities
    const opps_24h = await get("SELECT COUNT(*) as count FROM opportunities WHERE created_at >= datetime('now', '-24 hours')")
    const opps_24h_unique = await get("SELECT COUNT(*) as count FROM opportunities WHERE created_at >= datetime('now', '-24 hours') AND is_duplicate = 0 AND is_possible_anomaly = 0")
    const duplicates_24h = await get("SELECT COUNT(*) as count FROM opportunities WHERE created_at >= datetime('now', '-24 hours') AND is_duplicate = 1")
    const anomalies_active_unique = await get("SELECT COUNT(*) as count FROM opportunities WHERE is_possible_anomaly = 1 AND is_duplicate = 0 AND status = 'Nova'")
    const alerts_24h_unique = await get("SELECT COUNT(DISTINCT opportunity_id) as count FROM alert_triggers WHERE triggered_at >= datetime('now', '-24 hours')")

    res.status(200).json({
      success: true,
      database: 'connected',
      ingestion_active: getIngestionStatus(),
      tables: status,
      metrics: {
        total_sources: total_sources ? total_sources.count : 0,
        active_sources: active_sources ? active_sources.count : 0,
        error_sources: error_sources ? error_sources.count : 0,
        error_sources_active: error_sources_active ? error_sources_active.count : 0,
        healthy_sources: healthy_sources ? healthy_sources.count : 0,
        
        last_backfill: last_backfill_row ? last_backfill_row.created_at : null,
        last_cycle: last_cycle_row ? last_cycle_row.created_at : null,
        
        collected_24h: collected_24h ? collected_24h.count : 0,
        processed_24h: processed_24h ? processed_24h.count : 0,
        total_raw_messages: total_raw_messages ? total_raw_messages.count : 0,
        no_link_24h: no_link_24h ? no_link_24h.count : 0,
        with_link_24h: with_link_24h ? with_link_24h.count : 0,
        ruido_24h: ruido_24h ? ruido_24h.count : 0,

        opps_24h: opps_24h ? opps_24h.count : 0,
        opps_24h_unique: opps_24h_unique ? opps_24h_unique.count : 0,
        duplicates_24h: duplicates_24h ? duplicates_24h.count : 0,
        anomalies_active_unique: anomalies_active_unique ? anomalies_active_unique.count : 0,
        alerts_24h_unique: alerts_24h_unique ? alerts_24h_unique.count : 0
      }
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
}
