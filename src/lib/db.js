// src/lib/db.js
import sqlite3 from 'sqlite3'
import path from 'path'

const dbPath = path.resolve(process.cwd(), 'promoradar.db')

// Cache the database connection in Next.js server context to prevent duplicate files handles
let db

if (!global.dbConnection) {
  db = new sqlite3.Database(dbPath)
  db.configure("busyTimeout", 30000)
  global.dbConnection = db
  initializeDatabase(db)
} else {
  db = global.dbConnection
}

// Promisified database helpers
export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

export const run = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err)
      else resolve({ id: this.lastID, changes: this.changes })
    })
  })
}

export const get = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

function initializeDatabase(dbConnection) {
  dbConnection.serialize(() => {
    // 1. Sources table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS sources (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        external_identifier TEXT UNIQUE NOT NULL,
        status TEXT NOT NULL DEFAULT 'Ativa',
        last_ingested_at TEXT,
        last_error TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // 2. Raw messages table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS raw_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        source_id INTEGER NOT NULL,
        external_message_id TEXT,
        original_text TEXT NOT NULL,
        original_timestamp TEXT NOT NULL,
        ingested_at TEXT DEFAULT CURRENT_TIMESTAMP,
        processing_status TEXT NOT NULL DEFAULT 'pendente',
        processing_error TEXT,
        raw_payload TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(source_id) REFERENCES sources(id)
      )
    `)

    // 3. Opportunities table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS opportunities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        raw_message_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        normalized_product_name TEXT,
        current_price REAL NOT NULL,
        previous_price REAL,
        discount_percent REAL,
        store TEXT,
        url TEXT,
        category TEXT,
        status TEXT NOT NULL DEFAULT 'Nova',
        confidence_level TEXT NOT NULL DEFAULT 'indefinida',
        anomaly_score REAL DEFAULT 0,
        is_possible_anomaly INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(raw_message_id) REFERENCES raw_messages(id)
      )
    `)

    // 4. Classification reasons table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS classification_reasons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        opportunity_id INTEGER NOT NULL,
        reason_type TEXT NOT NULL,
        description TEXT NOT NULL,
        weight REAL DEFAULT 1.0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(opportunity_id) REFERENCES opportunities(id)
      )
    `)

    // 5. Opportunity events table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS opportunity_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        opportunity_id INTEGER NOT NULL,
        event_type TEXT NOT NULL,
        previous_value TEXT,
        new_value TEXT,
        note TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(opportunity_id) REFERENCES opportunities(id)
      )
    `)

    // 6. Alert rules table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS alert_rules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Ativo',
        rule_type TEXT NOT NULL,
        rule_config TEXT NOT NULL,
        last_triggered_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // 7. Alert triggers table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS alert_triggers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        alert_rule_id INTEGER NOT NULL,
        opportunity_id INTEGER NOT NULL,
        triggered_at TEXT DEFAULT CURRENT_TIMESTAMP,
        trigger_reason TEXT,
        FOREIGN KEY(alert_rule_id) REFERENCES alert_rules(id),
        FOREIGN KEY(opportunity_id) REFERENCES opportunities(id)
      )
    `)

    // 8. Settings table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `)

    // Seed default settings
    dbConnection.get("SELECT COUNT(*) as count FROM settings", (err, row) => {
      if (!err && row && row.count === 0) {
        dbConnection.run("INSERT INTO settings (key, value) VALUES ('anomaly_threshold', '50')")
        dbConnection.run("INSERT INTO settings (key, value) VALUES ('anomaly_keywords', 'bug, erro, corram, preço errado, preço absurdo, antes que cancelem, corra')")
      }
    })

    // 9. Coupons table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS coupons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        store TEXT NOT NULL,
        discount_value REAL NOT NULL,
        discount_type TEXT NOT NULL,
        min_purchase REAL DEFAULT 0,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'Ativo',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Seed default coupons
    dbConnection.get("SELECT COUNT(*) as count FROM coupons", (err, row) => {
      if (!err && row && row.count === 0) {
        dbConnection.run("INSERT INTO coupons (code, store, discount_value, discount_type, min_purchase, description) VALUES ('AMAZON20', 'Amazon', 20, 'percent', 150, '20% de desconto em compras acima de R$ 150')")
        dbConnection.run("INSERT INTO coupons (code, store, discount_value, discount_type, min_purchase, description) VALUES ('KABUMGamer', 'Kabum', 100, 'fixed', 800, 'R$ 100 de desconto fixo para compras acima de R$ 800')")
        dbConnection.run("INSERT INTO coupons (code, store, discount_value, discount_type, min_purchase, description) VALUES ('MAGALU50', 'Magazine Luiza', 50, 'fixed', 300, 'R$ 50 de desconto fixo para compras acima de R$ 300')")
        dbConnection.run("INSERT INTO coupons (code, store, discount_value, discount_type, min_purchase, description) VALUES ('NOTEGAME10', 'Dell', 10, 'percent', 3000, '10% de desconto em notebooks Dell acima de R$ 3000')")
        dbConnection.run("INSERT INTO coupons (code, store, discount_value, discount_type, min_purchase, description) VALUES ('SHOPEE10', 'Shopee', 10, 'percent', 50, '10% de desconto em compras acima de R$ 50')")
      }
    })

    // Helpers to add columns dynamically
    const addColumn = (table, column, type) => {
      dbConnection.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`, (err) => {
        // Ignore error if column already exists (typical in SQLite if run multiple times)
      })
    }

    addColumn('sources', 'last_successful_ingestion_at', 'TEXT')
    addColumn('sources', 'last_checked_at', 'TEXT')
    addColumn('sources', 'last_error', 'TEXT')
    addColumn('sources', 'ingestion_status', 'TEXT DEFAULT "Ativa"')
    addColumn('sources', 'last_message_id_seen', 'INTEGER')
    addColumn('sources', 'backfill_24h_last_run_at', 'TEXT')
    addColumn('sources', 'backfill_24h_message_count', 'INTEGER')
    addColumn('sources', 'live_polling_enabled', 'INTEGER DEFAULT 1')

    addColumn('raw_messages', 'telegram_message_url', 'TEXT')
    addColumn('raw_messages', 'extracted_urls_json', 'TEXT')
    addColumn('raw_messages', 'extracted_buttons_json', 'TEXT')
    addColumn('raw_messages', 'extracted_entities_json', 'TEXT')
    addColumn('raw_messages', 'raw_payload', 'TEXT')

    addColumn('opportunities', 'offer_url_original', 'TEXT')
    addColumn('opportunities', 'offer_url_resolved', 'TEXT')
    addColumn('opportunities', 'offer_url_domain', 'TEXT')
    addColumn('opportunities', 'telegram_message_url', 'TEXT')
    addColumn('opportunities', 'link_extraction_source', 'TEXT')
    addColumn('opportunities', 'link_confidence', 'TEXT')
    addColumn('opportunities', 'link_validation_status', 'TEXT')
    addColumn('opportunities', 'duplicate_group_key', 'TEXT')
    addColumn('opportunities', 'is_duplicate', 'INTEGER DEFAULT 0')

    addColumn('alert_triggers', 'is_read', 'INTEGER DEFAULT 0')
    addColumn('alert_triggers', 'read_at', 'TEXT')

    // Create ingestion_events table
    dbConnection.run(`
      CREATE TABLE IF NOT EXISTS ingestion_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        source_id INTEGER,
        raw_message_id INTEGER,
        opportunity_id INTEGER,
        message TEXT NOT NULL,
        metadata_json TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Clean duplicates from raw_messages before creating unique index
    dbConnection.run(`
      DELETE FROM raw_messages 
      WHERE rowid NOT IN (
        SELECT MIN(rowid) 
        FROM raw_messages 
        GROUP BY source_id, external_message_id
      )
    `, () => {
      dbConnection.run(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_raw_messages_source_msg 
        ON raw_messages (source_id, external_message_id)
      `)
    })

    // Run seeds if sources table is empty
    dbConnection.get("SELECT COUNT(*) as count FROM sources", (err, row) => {
      if (err || (row && row.count > 0)) return

      console.log("Seeding initial database data...")

      // Seed sources
      dbConnection.run("INSERT INTO sources (name, type, external_identifier) VALUES (?, ?, ?)", ['Canal OfertasGamer', 'Canal Telegram', '@ofertasgamer'])
      dbConnection.run("INSERT INTO sources (name, type, external_identifier) VALUES (?, ?, ?)", ['Grupo PromosBR', 'Grupo Telegram', '@promosbr_group'])
      dbConnection.run("INSERT INTO sources (name, type, external_identifier) VALUES (?, ?, ?)", ['Canal PromosVIP', 'Canal Telegram', '@promosvip'])

      // Seed raw messages
      dbConnection.run(`
        INSERT INTO raw_messages (source_id, external_message_id, original_text, original_timestamp, processing_status) 
        VALUES (1, '1001', '🔥 PROMOÇÃO IMPERDÍVEL! 🔥\n\nConsole PlayStation 5 Slim 1TB com 2 jogos inclusos por apenas R$ 3.499,00 em até 10x sem juros!\n\nLink: https://amazon.com.br/dp/B08865\n\nPreço muito bom, corre!', '2026-06-02 15:42:00', 'processado')
      `)
      dbConnection.run(`
        INSERT INTO raw_messages (source_id, external_message_id, original_text, original_timestamp, processing_status) 
        VALUES (2, '2001', 'Notebook Dell G15 por R$ 4199. Frete grátis usando cupom!\n\nPegue aqui: https://dell.com.br/g15-gamer\nCupom: NOTEGAME10', '2026-06-02 14:15:00', 'processado')
      `)
      dbConnection.run(`
        INSERT INTO raw_messages (source_id, external_message_id, original_text, original_timestamp, processing_status) 
        VALUES (3, '3001', '🚨 CORRE QUE É BUG! 🚨\n\niPhone 15 Pro Max 256GB por R$ 1.999,00!!\n\nLink: https://magazineluiza.com.br/iphone15promax\n\nCOMPRA LOGO ANTES QUE CANCELEM!!', '2026-06-02 16:02:00', 'processado')
      `)
      dbConnection.run(`
        INSERT INTO raw_messages (source_id, external_message_id, original_text, original_timestamp, processing_status) 
        VALUES (3, '3002', 'Esta mensagem não tem nenhum link ou preço. Apenas bate-papo de chat.', '2026-06-02 16:10:00', 'ruido')
      `)

      // Seed opportunities
      dbConnection.run(`
        INSERT INTO opportunities (raw_message_id, title, normalized_product_name, current_price, previous_price, discount_percent, store, url, category, status, confidence_level, is_possible_anomaly)
        VALUES (1, 'Console PlayStation 5 Slim 1TB + 2 Jogos', 'PlayStation 5 Slim', 3499.00, 4299.00, 18, 'Amazon', 'https://amazon.com.br/dp/B08865', 'Games', 'Nova', 'alta', 0)
      `)
      dbConnection.run(`
        INSERT INTO opportunities (raw_message_id, title, normalized_product_name, current_price, previous_price, discount_percent, store, url, category, status, confidence_level, is_possible_anomaly)
        VALUES (2, 'Notebook Gamer Dell G15 Ryzen 5 8GB 512GB RTX 3050', 'Notebook Gamer Dell G15', 4199.00, 5299.00, 20, 'Dell', 'https://dell.com.br/g15-gamer', 'Informática', 'Em análise', 'media', 0)
      `)
      dbConnection.run(`
        INSERT INTO opportunities (raw_message_id, title, normalized_product_name, current_price, previous_price, discount_percent, store, url, category, status, confidence_level, is_possible_anomaly)
        VALUES (3, 'iPhone 15 Pro Max 256GB Titânio Natural', 'iPhone 15 Pro Max', 1999.00, 8999.00, 77, 'Magazine Luiza', 'https://magazineluiza.com.br/iphone15promax', 'Smartphones', 'Nova', 'alta', 1)
      `)

      // Seed classification reasons
      dbConnection.run("INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (1, 'price_detected', 'Preço normalizado detectado: R$ 3.499,00')")
      dbConnection.run("INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (1, 'link_detected', 'Link de e-commerce reconhecido: Amazon')")
      dbConnection.run("INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (2, 'price_detected', 'Preço normalizado detectado: R$ 4.199,00')")
      dbConnection.run("INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (3, 'anomaly_keyword', 'Termo de suspeita de bug \"bug\" identificado')")
      dbConnection.run("INSERT INTO classification_reasons (opportunity_id, reason_type, description) VALUES (3, 'historical_price_drop', 'Queda de preço expressiva detectada: 77%')")

      // Seed opportunity events
      dbConnection.run("INSERT INTO opportunity_events (opportunity_id, event_type, note) VALUES (1, 'criacao', 'Oportunidade detectada e criada automaticamente')")
      dbConnection.run("INSERT INTO opportunity_events (opportunity_id, event_type, note) VALUES (2, 'criacao', 'Oportunidade detectada e criada automaticamente')")
      dbConnection.run("INSERT INTO opportunity_events (opportunity_id, event_type, note) VALUES (3, 'criacao', 'Oportunidade detectada e classificada como possível anomalia')")

      // Seed alert rules
      dbConnection.run("INSERT INTO alert_rules (name, rule_type, rule_config) VALUES ('Alerta Notebooks', 'categoria', 'Informática')")
      dbConnection.run("INSERT INTO alert_rules (name, rule_type, rule_config) VALUES ('Suspeita de Bug Extremo', 'anomalia', 'Desconto >= 50%')")

      // Seed alert triggers
      dbConnection.run("INSERT INTO alert_triggers (alert_rule_id, opportunity_id, trigger_reason) VALUES (2, 3, 'iPhone 15 Pro Max atingiu o critério de queda > 50%')")
    })

    // Seed new channels if not exists
    const newSources = [
      { name: 'PromoTom', type: 'Canal Telegram', external_identifier: '@promotom' },
      { name: 'Wolf Ofertas', type: 'Canal Telegram', external_identifier: '@wolf_ofertas' },
      { name: 'PromoTom Cupons', type: 'Canal Telegram', external_identifier: '@promotomcupons' },
      { name: 'Achadinhos do Dja', type: 'Canal Telegram', external_identifier: '@Achadinhosdodja' },
      { name: 'Promoções e Cupons Globais', type: 'Canal Telegram', external_identifier: '@promocoesecuponsglobais' },
      { name: 'Achados Hardware', type: 'Canal Telegram', external_identifier: '@achadoshardware' },
      { name: 'Garimpeiros Oficial', type: 'Canal Telegram', external_identifier: '@garimpeirosoficial' },
      { name: 'Promos Diariamente 1', type: 'Canal Telegram', external_identifier: '@PromosDiariamente1' },
      { name: 'Xet das Promoções', type: 'Canal Telegram', external_identifier: '@xetdaspromocoes' },
      { name: 'Iskandar Souza', type: 'Canal Telegram', external_identifier: '@IskandarSouza' },
      { name: 'Super Desconto da China Grupo', type: 'Grupo Telegram', external_identifier: '@SuperDescontodaChinaGrupo' },
      { name: 'Para Seu Baby', type: 'Canal Telegram', external_identifier: '@paraseubaby' },
      { name: 'Correa Amiga Promoção', type: 'Canal Telegram', external_identifier: '@Correamigapromocao' },
      { name: 'Promo Espace', type: 'Canal Telegram', external_identifier: '@promoespace' },
      { name: 'Um Tico Promos', type: 'Canal Telegram', external_identifier: '@umticopromos' },
      { name: 'Nerd Ofertas', type: 'Canal Telegram', external_identifier: '@nerdofertas' },
      { name: 'China Cupons BR', type: 'Canal Telegram', external_identifier: '@Chinacuponsbr' },
      { name: 'AliExpress Promoções e Cupons BR', type: 'Canal Telegram', external_identifier: '@AliexpresspromocoesecuponsBR' },
      { name: 'Importa Hardware Canal', type: 'Canal Telegram', external_identifier: '@ImportaHardwareCanal' },
      { name: 'Promos Bizuradas', type: 'Canal Telegram', external_identifier: '@promosbizuradas' },
      { name: 'Ofertas de Computador', type: 'Canal Telegram', external_identifier: '@ofertasdecomputador' },
      { name: 'CT Desconto Mate', type: 'Canal Telegram', external_identifier: '@ctdescontomate' },
      { name: 'Grupo PromoNation', type: 'Grupo Telegram', external_identifier: '@grupopromonation' },
      { name: 'Fones Speaker Cupons', type: 'Canal Telegram', external_identifier: '@FonesSpeakerCupons' },
      { name: 'Bugadão Promoções', type: 'Canal Telegram', external_identifier: '@bugadaopromocoes' },
      { name: 'Ultra Ofertas', type: 'Canal Telegram', external_identifier: '@ultraofertas' },
      { name: 'Fada dos Cupons', type: 'Canal Telegram', external_identifier: '@fadadoscupons' },
      { name: 'SDM Links', type: 'Canal Telegram', external_identifier: '@sdmlinks' },
      { name: 'Cupons AliExpress China Cupons BR', type: 'Canal Telegram', external_identifier: '@CuponsAliExpressChinaCuponsBR' }
    ]

    newSources.forEach(src => {
      dbConnection.run(
        "INSERT OR IGNORE INTO sources (name, type, external_identifier) VALUES (?, ?, ?)",
        [src.name, src.type, src.external_identifier]
      )
    })
  })
}

export default db

// Start background ingestion worker cleanly to avoid circular dependencies
if (typeof window === 'undefined') {
  setTimeout(async () => {
    try {
      const { startBackgroundIngestion } = await import('./ingestion/ingestService')
      startBackgroundIngestion()
    } catch (e) {
      console.error("Failed to start background ingestion:", e)
    }
  }, 5000)
}

