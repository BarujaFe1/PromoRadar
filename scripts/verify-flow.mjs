// scripts/verify-flow.mjs
import assert from 'assert'
import { extractPrice, extractLinks, detectStore, detectCategory, detectKeywords } from '../src/lib/processor/parser.js'

console.log('=== INICIANDO TESTES DE PARSER ===')

// 1. Test extractPrice
try {
  assert.strictEqual(extractPrice('Console por R$ 3.499,00'), 3499.00)
  assert.strictEqual(extractPrice('Teclado por R$ 189,90'), 189.90)
  assert.strictEqual(extractPrice('Notebook de 4199 no boleto'), 4199.00)
  assert.strictEqual(extractPrice('Sem preco aqui'), null)
  console.log('✓ extractPrice: OK')
} catch (e) {
  console.error('✗ extractPrice falhou:', e)
  process.exit(1)
}

// 2. Test extractLinks
try {
  const links = extractLinks('Compre aqui: https://amazon.com.br/dp/B08865')
  assert.strictEqual(links.length, 1)
  assert.strictEqual(links[0], 'https://amazon.com.br/dp/B08865')
  console.log('✓ extractLinks: OK')
} catch (e) {
  console.error('✗ extractLinks falhou:', e)
  process.exit(1)
}

// 3. Test detectStore
try {
  assert.strictEqual(detectStore('', 'https://amazon.com/some-product'), 'Amazon')
  assert.strictEqual(detectStore('', 'https://kabum.com.br/product'), 'Kabum')
  assert.strictEqual(detectStore('pegue na magalu', ''), 'Magazine Luiza')
  assert.strictEqual(detectStore('compre no site da dell', 'https://dell.com.br'), 'Dell')
  assert.strictEqual(detectStore('desconhecido', ''), 'Varejista')
  console.log('✓ detectStore: OK')
} catch (e) {
  console.error('✗ detectStore falhou:', e)
  process.exit(1)
}

// 4. Test detectCategory
try {
  assert.strictEqual(detectCategory('teclado gamer mecanico'), 'Games')
  assert.strictEqual(detectCategory('Notebook Asus Ryzen'), 'Informática')
  assert.strictEqual(detectCategory('iPhone 15 Pro Max'), 'Smartphones')
  assert.strictEqual(detectCategory('Smart TV LG 55'), 'Eletrodomésticos')
  assert.strictEqual(detectCategory('Outra coisa aleatoria'), 'Geral')
  console.log('✓ detectCategory: OK')
} catch (e) {
  console.error('✗ detectCategory falhou:', e)
  process.exit(1)
}

// 5. Test detectKeywords
try {
  const res1 = detectKeywords('🔥 PROMOÇÃO IMPERDÍVEL! 🔥')
  assert.strictEqual(res1.hasPromo, true)
  assert.strictEqual(res1.hasAnomaly, false)

  const res2 = detectKeywords('🚨 CORRE QUE É BUG! 🚨')
  assert.strictEqual(res2.hasPromo, false)
  assert.strictEqual(res2.hasAnomaly, true)
  
  console.log('✓ detectKeywords: OK')
} catch (e) {
  console.error('✗ detectKeywords falhou:', e)
  process.exit(1)
}

console.log('\n=== INICIANDO TESTES DE INTEGRAÇÃO BANCO DE DADOS ===')

// Wait, let's dynamically load database module to check connectivity
try {
  // Mock Next.js process.cwd() context
  const { query, run } = await import('../src/lib/db.js')
  const { runProcessing } = await import('../src/lib/processor/processorService.js')
  
  const sourcesCount = await query("SELECT COUNT(*) as count FROM sources")
  assert.ok(sourcesCount[0].count > 0, 'Deve ter fontes cadastradas pelo seed')
  console.log(`✓ Conectividade com SQLite: OK (${sourcesCount[0].count} fontes no banco)`)
  
  // Clean up any test records first
  await run("DELETE FROM raw_messages WHERE external_message_id LIKE 'test_dup_%'")
  await run("DELETE FROM opportunities WHERE duplicate_group_key LIKE '%_amazon_3999.00_amazoncombr'")
  
  // Insert two raw messages that will result in the same duplicate_group_key
  const sourceId = 1 // Canal OfertasGamer
  const text1 = "🔥 Notebook Gamer Asus RTX 3050 por R$ 3999,00!\nLink: https://amazon.com.br/dp/asus-rtx-3050\nCorra!"
  const text2 = "🔥 Notebook Gamer Asus RTX 3050 por R$ 3999,00!!\nPegue aqui: https://amazon.com.br/dp/asus-rtx-3050"
  
  await run(`
    INSERT INTO raw_messages (source_id, external_message_id, original_text, original_timestamp, processing_status)
    VALUES (?, 'test_dup_1', ?, datetime('now'), 'pendente')
  `, [sourceId, text1])
  
  await run(`
    INSERT INTO raw_messages (source_id, external_message_id, original_text, original_timestamp, processing_status)
    VALUES (?, 'test_dup_2', ?, datetime('now'), 'pendente')
  `, [sourceId, text2])
  
  // Run processor
  const stats = await runProcessing()
  console.log(`Processor stats:`, stats)
  
  // Check results
  const results = await query(`
    SELECT title, current_price, is_duplicate, duplicate_group_key 
    FROM opportunities 
    WHERE duplicate_group_key LIKE '%_amazon_3999.00_amazoncombr'
  `)
  
  assert.strictEqual(results.length, 2, 'Deve ter gerado 2 opportunities')
  
  const original = results.find(r => r.is_duplicate === 0)
  const duplicate = results.find(r => r.is_duplicate === 1)
  
  assert.ok(original, 'Deve haver uma oportunidade original (is_duplicate = 0)')
  assert.ok(duplicate, 'Deve haver uma oportunidade duplicada (is_duplicate = 1)')
  assert.strictEqual(original.duplicate_group_key, duplicate.duplicate_group_key, 'Devem compartilhar a mesma duplicate_group_key')
  
  console.log('✓ Deduplicação Nível 2: OK')

  // Clean up test records
  await run("DELETE FROM raw_messages WHERE external_message_id LIKE 'test_dup_%'")
  await run("DELETE FROM opportunities WHERE duplicate_group_key LIKE '%_amazon_3999.00_amazoncombr'")

  const rawMsgCount = await query("SELECT COUNT(*) as count FROM raw_messages")
  console.log(`✓ Rastreabilidade total: OK (${rawMsgCount[0].count} mensagens brutas no banco)`)

  const oppCount = await query("SELECT COUNT(*) as count FROM opportunities")
  console.log(`✓ Oportunidades processadas: OK (${oppCount[0].count} no banco)`)
  
  console.log('=== TODOS OS TESTES PASSARAM COM SUCESSO! ===')
  process.exit(0)
} catch (e) {
  console.error('✗ Testes de banco falharam:', e)
  process.exit(1)
}
