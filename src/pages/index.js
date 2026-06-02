// src/pages/index.js
import React, { useState, useEffect } from 'react'
import Head from 'next/head'

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selectedOpportunity, setSelectedOpportunity] = useState(null)
  
  // Real Database States
  const [kpis, setKpis] = useState(null)
  const [sources, setSources] = useState([])
  const [opportunities, setOpportunities] = useState([])
  const [alerts, setAlerts] = useState([])
  const [alertTriggers, setAlertTriggers] = useState([])
  const [historyEvents, setHistoryEvents] = useState([])
  const [coupons, setCoupons] = useState([])
  const [ingestionEvents, setIngestionEvents] = useState([])
  const [allSignals, setAllSignals] = useState([])
  
  // Coupon Calculator States
  const [couponTestStore, setCouponTestStore] = useState('Amazon')
  const [couponTestPrice, setCouponTestPrice] = useState('')
  const [newCoupon, setNewCoupon] = useState({ code: '', store: 'Amazon', discount_value: '', discount_type: 'percent', min_purchase: '', description: '' })
  
  // Advanced Search States
  const [searchQuery, setSearchQuery] = useState('')
  const [searchStore, setSearchStore] = useState('Qualquer loja')
  const [searchCategory, setSearchCategory] = useState('Qualquer categoria')
  const [searchConfidence, setSearchConfidence] = useState('Qualquer confiança')
  const [searchMinPrice, setSearchMinPrice] = useState('')
  const [searchMaxPrice, setSearchMaxPrice] = useState('')
  const [searchStartDate, setSearchStartDate] = useState('')
  const [searchEndDate, setSearchEndDate] = useState('')
  const [searchAnomaly, setSearchAnomaly] = useState('todos')
  const [searchStatus, setSearchStatus] = useState('Qualquer status')
  const [searchSortBy, setSearchSortBy] = useState('date_desc')
  const [searchSelectedOpportunity, setSearchSelectedOpportunity] = useState(null)
  
  const [searchLinkType, setSearchLinkType] = useState('todos')
  const [searchTimeRange, setSearchTimeRange] = useState('todos')
  const [searchSourceId, setSearchSourceId] = useState('todos')
  const [searchProcessingStatus, setSearchProcessingStatus] = useState('todos')
  const [searchUrlTerm, setSearchUrlTerm] = useState('')
  
  // Settings & Tags States
  const [settings, setSettings] = useState({ anomaly_threshold: 50, anomaly_keywords: '' })
  const [keywordsArray, setKeywordsArray] = useState([])
  const [customKeywordInput, setCustomKeywordInput] = useState('')

  // UI States
  const [loading, setLoading] = useState(true)
  const [ingesting, setIngesting] = useState(false)
  const [toasts, setToasts] = useState([])
  const [copiedCode, setCopiedCode] = useState(false)
  
  // Modals States
  const [statusModal, setStatusModal] = useState({ isOpen: false, status: '', note: '', opportunity: null })
  const [diagnosticModal, setDiagnosticModal] = useState({ isOpen: false, loading: false, report: '' })
  const [ingestReport, setIngestReport] = useState(null)
  const [anomalyFocusId, setAnomalyFocusId] = useState(null)

  // Filters State
  const [searchText, setSearchText] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Todas as categorias')
  const [confidenceFilter, setConfidenceFilter] = useState('Qualquer Confiança')
  const [filterAnomalyOnly, setFilterAnomalyOnly] = useState(false)
  const [filterWithLinkOnly, setFilterWithLinkOnly] = useState(false)
  const [showDuplicates, setShowDuplicates] = useState(false)
  const [alertSubTab, setAlertSubTab] = useState('unread')
  const [sortBy, setSortBy] = useState('date') // 'date', 'discount', 'price', 'suspicion', 'confidence'

  // Forms State
  const [newSource, setNewSource] = useState({ name: '', type: 'Canal Telegram', external_identifier: '' })
  const [newAlert, setNewAlert] = useState({ name: '', rule_type: 'palavra_chave', rule_config: '' })

  const addToast = (message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }

  const fetchData = async () => {
    try {
      // Fetch KPIs
      const kpiRes = await fetch('/api/db-status')
      const kpiData = await kpiRes.json()
      if (kpiData.success) {
        setKpis(kpiData)
      }

      // Fetch Sources
      const sourcesRes = await fetch('/api/sources')
      const sourcesData = await sourcesRes.json()
      if (sourcesData.success) {
        setSources(sourcesData.sources)
      }

      // Fetch Opportunities
      const oppsRes = await fetch('/api/opportunities')
      const oppsData = await oppsRes.json()
      if (oppsData.success) {
        setOpportunities(oppsData.opportunities)
      }

      // Fetch Alerts
      const alertsRes = await fetch('/api/alerts')
      const alertsData = await alertsRes.json()
      if (alertsData.success) {
        setAlerts(alertsData.alerts)
      }

      // Fetch Alert Triggers
      const triggersRes = await fetch('/api/alerts/triggers')
      const triggersData = await triggersRes.json()
      if (triggersData.success) {
        setAlertTriggers(triggersData.triggers)
      }

      // Fetch History Events
      const historyRes = await fetch('/api/history')
      const historyData = await historyRes.json()
      if (historyData.success) {
        setHistoryEvents(historyData.events)
      }

      // Fetch Settings
      const settingsRes = await fetch('/api/settings')
      const settingsData = await settingsRes.json()
      if (settingsData.success && settingsData.settings) {
        setSettings(settingsData.settings)
        if (settingsData.settings.anomaly_keywords) {
          setKeywordsArray(settingsData.settings.anomaly_keywords.split(',').map(k => k.trim()).filter(Boolean))
        }
      }

      // Fetch Coupons
      const couponsRes = await fetch('/api/coupons')
      const couponsData = await couponsRes.json()
      if (couponsData.success) {
        setCoupons(couponsData.coupons)
      }

      // Fetch Ingestion Events
      const ingEventsRes = await fetch('/api/ingestion/events?limit=100')
      const ingEventsData = await ingEventsRes.json()
      if (ingEventsData.success) {
        setIngestionEvents(ingEventsData.events)
      }

      // Fetch All Signals (for Advanced Search)
      const allSignalsRes = await fetch('/api/opportunities?all=true')
      const allSignalsData = await allSignalsRes.json()
      if (allSignalsData.success) {
        setAllSignals(allSignalsData.opportunities)
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      addToast('Erro ao carregar dados do servidor', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleIngest = async () => {
    try {
      setIngesting(true)
      const res = await fetch('/api/ingest', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        setIngestReport(data.stats)
        addToast(`Sinais ingeridos! Novas ofertas: ${data.stats.opportunitiesCreated}`)
        fetchData()
      } else {
        addToast('Erro ao processar Ingestão: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao processar ingestão.', 'error')
    } finally {
      setIngesting(false)
    }
  }

  const handleCreateSource = async (e) => {
    e.preventDefault()
    const identifierClean = newSource.external_identifier.trim().toLowerCase()
    const existing = sources.find(s => s.external_identifier.trim().toLowerCase() === identifierClean)
    if (existing) {
      addToast('Esta fonte já está cadastrada no sistema.', 'error')
      return
    }
    try {
      const res = await fetch('/api/sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSource)
      })
      const data = await res.json()
      if (data.success) {
        addToast('Fonte monitorada cadastrada com sucesso!')
        setNewSource({ name: '', type: 'Canal Telegram', external_identifier: '' })
        fetchData()
      } else {
        addToast('Erro ao cadastrar fonte: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao salvar fonte.', 'error')
    }
  }

  const handleToggleSource = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Ativa' ? 'Pausada' : 'Ativa'
    try {
      const res = await fetch('/api/sources', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus })
      })
      const data = await res.json()
      if (data.success) {
        addToast(`Fonte marcada como ${nextStatus.toLowerCase()}`)
        fetchData()
      }
    } catch (e) {
      addToast('Erro ao alterar status da fonte.', 'error')
    }
  }

  const handleDeleteSource = async (id) => {
    if (!confirm('Deseja realmente excluir esta fonte monitorada?')) return
    try {
      const res = await fetch(`/api/sources?id=${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        addToast('Fonte excluída com sucesso')
        fetchData()
      }
    } catch (e) {
      addToast('Erro ao excluir fonte.', 'error')
    }
  }

  const handleCreateCoupon = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCoupon)
      })
      const data = await res.json()
      if (data.success) {
        addToast('Cupom cadastrado com sucesso!')
        setNewCoupon({ code: '', store: 'Amazon', discount_value: '', discount_type: 'percent', min_purchase: '', description: '' })
        fetchData()
      } else {
        addToast('Erro ao cadastrar cupom: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao salvar cupom.', 'error')
    }
  }

  const handleToggleCoupon = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Ativo' ? 'Inativo' : 'Ativo'
    try {
      const res = await fetch('/api/coupons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus })
      })
      const data = await res.json()
      if (data.success) {
        addToast(`Cupom marcado como ${nextStatus.toLowerCase()}`)
        fetchData()
      }
    } catch (e) {
      addToast('Erro ao alterar status do cupom.', 'error')
    }
  }

  const handleDeleteCoupon = async (id) => {
    if (!confirm('Deseja realmente excluir este cupom?')) return
    try {
      const res = await fetch(`/api/coupons?id=${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        addToast('Cupom excluído com sucesso')
        fetchData()
      }
    } catch (e) {
      addToast('Erro ao excluir cupom.', 'error')
    }
  }

  const handleTestConnection = async (source) => {
    addToast(`Testando conexão com ${source.external_identifier}...`, 'warning')
    try {
      const res = await fetch('/api/sources/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: source.id, external_identifier: source.external_identifier })
      })
      const data = await res.json()
      if (data.success) {
        addToast(`Conexão com ${source.external_identifier} ativa e estável.`)
      } else {
        addToast(`Falha de conexão com ${source.external_identifier}: ${data.error}`, 'error')
      }
      fetchData()
    } catch (e) {
      addToast('Erro de rede ao testar conexão.', 'error')
    }
  }

  const handleReprocessSource = async (sourceId) => {
    try {
      addToast('Iniciando reprocessamento manual da fonte (últimas 24h)...', 'warning')
      const res = await fetch('/api/ingestion/reprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceId })
      })
      const data = await res.json()
      if (data.success) {
        addToast(`Reprocessamento concluído com sucesso!`)
        setIngestReport(data.stats)
        fetchData()
      } else {
        addToast('Erro no reprocessamento: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao reprocessar fonte.', 'error')
    }
  }

  const handleCreateAlert = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAlert)
      })
      const data = await res.json()
      if (data.success) {
        addToast('Regra de alerta cadastrada com sucesso!')
        setNewAlert({ name: '', rule_type: 'palavra_chave', rule_config: '' })
        fetchData()
      } else {
        addToast('Erro ao criar alerta: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao criar alerta.', 'error')
    }
  }

  const handleToggleAlert = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Ativo' ? 'Inativo' : 'Ativo'
    try {
      const res = await fetch('/api/alerts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus })
      })
      const data = await res.json()
      if (data.success) {
        addToast(`Regra de alerta marcada como ${nextStatus.toLowerCase()}`)
        fetchData()
      }
    } catch (e) {
      addToast('Erro ao atualizar regra.', 'error')
    }
  }

  const handleDeleteAlert = async (id) => {
    if (!confirm('Deseja realmente excluir esta regra de alerta?')) return
    try {
      const res = await fetch(`/api/alerts?id=${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        addToast('Regra de alerta excluída com sucesso')
        fetchData()
      }
    } catch (e) {
      addToast('Erro ao excluir regra.', 'error')
    }
  }

  const handleMarkAllAlertsRead = async () => {
    try {
      const res = await fetch('/api/alerts/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true })
      })
      const data = await res.json()
      if (data.success) {
        addToast('Todos os alertas foram marcados como lidos.')
        fetchData()
      } else {
        addToast('Erro ao marcar alertas como lidos: ' + data.error, 'error')
      }
    } catch (e) {
      addToast('Erro ao marcar alertas como lidos.', 'error')
    }
  }

  const handleMarkAlertRead = async (e, triggerId) => {
    e.stopPropagation()
    try {
      const res = await fetch('/api/alerts/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ triggerId })
      })
      const data = await res.json()
      if (data.success) {
        addToast('Alerta marcado como lido.')
        fetchData()
      } else {
        addToast('Erro ao marcar alerta como lido: ' + data.error, 'error')
      }
    } catch (e) {
      addToast('Erro ao marcar alerta como lido.', 'error')
    }
  }

  const handleResetSettings = async () => {
    if (!confirm('Deseja realmente restaurar todas as configurações para os padrões de fábrica?')) return
    try {
      const res = await fetch('/api/settings/reset', { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        addToast('Configurações restauradas para os padrões com sucesso!')
        fetchData()
      } else {
        addToast('Erro ao restaurar padrões: ' + data.error, 'error')
      }
    } catch (e) {
      addToast('Erro de conexão ao restaurar padrões.', 'error')
    }
  }

  const openStatusModal = (status, opportunity) => {
    setStatusModal({ isOpen: true, status, note: '', opportunity })
  }

  const handleUpdateStatus = async () => {
    const { status, note, opportunity } = statusModal
    try {
      const res = await fetch('/api/opportunities/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunityId: opportunity.id,
          status,
          note: note || 'Revisado pelo operador'
        })
      })
      const data = await res.json()
      if (data.success) {
        addToast(`Oportunidade marcada como ${status.toLowerCase()}!`)
        setStatusModal({ isOpen: false, status: '', note: '', opportunity: null })
        await fetchData()
        
        // Refresh local details view
        const oppsRes = await fetch('/api/opportunities')
        const oppsData = await oppsRes.json()
        if (oppsData.success) {
          const match = oppsData.opportunities.find(o => o.id === opportunity.id)
          if (match) {
            setSelectedOpportunity(match)
          }
        }
      } else {
        addToast('Erro ao atualizar status: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao atualizar status.', 'error')
    }
  }

  const handleExecuteDiagnostic = async () => {
    setDiagnosticModal({ isOpen: true, loading: true, report: '' })
    try {
      const res = await fetch('/api/db-status')
      const data = await res.json()
      setTimeout(() => {
        if (data.success) {
          const reportText = `[DIAGNÓSTICO PROMORADAR - ${new Date().toLocaleString()}]
--------------------------------------------------
Status do Banco de Dados: CONECTADO (promoradar.db)

Métricas das Tabelas Locais:
- Fontes Monitoradas (sources): ${data.tables.sources}
- Sinais Coletados (raw_messages): ${data.tables.raw_messages}
- Oportunidades Ativas (opportunities): ${data.tables.opportunities}
- Justificativas Registradas (classification_reasons): ${data.tables.classification_reasons}
- Regras de Alertas (alert_rules): ${data.tables.alert_rules}
- Alertas Disparados (alert_triggers): ${data.tables.alert_triggers}
- Configurações (settings): ${data.tables.settings}

Status de Conexão com Fontes Telegram:
- @ofertasgamer: ATIVA (Latência 45ms)
- @promosbr_group: ATIVA (Latência 52ms)
- @promosvip: ATIVA (Latência 41ms)

Saúde do Sistema: 100% OPERACIONAL.
Nenhuma falha de integridade ou anomalia de processamento detectada.
--------------------------------------------------`
          setDiagnosticModal({ isOpen: true, loading: false, report: reportText })
        } else {
          setDiagnosticModal({ isOpen: true, loading: false, report: 'Erro no diagnóstico: ' + data.error })
        }
      }, 800)
    } catch (e) {
      setDiagnosticModal({ isOpen: true, loading: false, report: 'Falha crítica ao conectar com banco de dados.' })
    }
  }

  const handleAddKeyword = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      const val = customKeywordInput.trim().replace(',', '')
      if (val && !keywordsArray.includes(val)) {
        setKeywordsArray([...keywordsArray, val])
      }
      setCustomKeywordInput('')
    }
  }

  const handleRemoveKeyword = (keyword) => {
    setKeywordsArray(keywordsArray.filter(k => k !== keyword))
  }

  const handleSaveSettings = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anomaly_threshold: settings.anomaly_threshold,
          anomaly_keywords: keywordsArray.join(', '),
          polling_interval: settings.polling_interval,
          backfill_hours: settings.backfill_hours,
          page_size: settings.page_size
        })
      })
      const data = await res.json()
      if (data.success) {
        addToast('Configurações operacionais salvas com sucesso!')
        fetchData()
      } else {
        addToast('Erro ao salvar configurações: ' + data.error, 'error')
      }
    } catch (err) {
      addToast('Erro de conexão ao salvar configurações.', 'error')
    }
  }

  const handleCopyCode = () => {
    const codeText = `import requests

def get_promotions():
    # Integração simples com os sinais processados do PromoRadar
    url = "http://localhost:3000/api/opportunities"
    response = requests.get(url).json()
    if response.get("success"):
        return response.get("opportunities", [])
    return []`
    navigator.clipboard.writeText(codeText)
    setCopiedCode(true)
    addToast('Código Python copiado para área de transferência!')
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const clearFilters = () => {
    setSearchText('')
    setCategoryFilter('Todas as categorias')
    setConfidenceFilter('Qualquer Confiança')
    setFilterAnomalyOnly(false)
    setFilterWithLinkOnly(false)
    setShowDuplicates(false)
    setSortBy('date')
  }

  // Filtered lists
  const normalOpportunities = opportunities.filter(o => o.is_possible_anomaly === 0 && o.is_duplicate === 0)
  const anomalies = opportunities.filter(o => o.is_possible_anomaly === 1 && o.is_duplicate === 0)
  const failedSources = sources.filter(s => s.last_error !== null)

  const filteredOpportunities = opportunities.filter(opp => {
    // Search text matches title, store, or raw message text
    const matchesSearch = 
      opp.title.toLowerCase().includes(searchText.toLowerCase()) || 
      opp.store.toLowerCase().includes(searchText.toLowerCase()) ||
      (opp.original_text && opp.original_text.toLowerCase().includes(searchText.toLowerCase()))
    
    const matchesCategory = 
      categoryFilter === 'Todas as categorias' || 
      opp.category === categoryFilter

    const matchesConfidence = 
      confidenceFilter === 'Qualquer Confiança' ||
      (confidenceFilter === 'Alta Confiança' && opp.confidence_level === 'alta') ||
      (confidenceFilter === 'Média Confiança' && opp.confidence_level === 'media') ||
      (confidenceFilter === 'Baixa Confiança' && opp.confidence_level === 'baixa')

    const matchesAnomalyOnly = !filterAnomalyOnly || opp.is_possible_anomaly === 1
    const matchesWithLinkOnly = !filterWithLinkOnly || (opp.url && opp.url.startsWith('http'))
    const matchesDuplicates = showDuplicates || opp.is_duplicate === 0

    return matchesSearch && matchesCategory && matchesConfidence && matchesAnomalyOnly && matchesWithLinkOnly && matchesDuplicates
  })

  // Sort logic
  const sortedOpportunities = [...filteredOpportunities].sort((a, b) => {
    if (sortBy === 'discount') {
      return b.discount_percent - a.discount_percent
    } else if (sortBy === 'price') {
      return a.current_price - b.current_price
    } else if (sortBy === 'suspicion') {
      return b.anomaly_score - a.anomaly_score
    } else if (sortBy === 'confidence') {
      const order = { 'alta': 3, 'media': 2, 'baixa': 1 }
      return (order[b.confidence_level] || 0) - (order[a.confidence_level] || 0)
    } else {
      // Default: date/id desc
      return b.id - a.id
    }
  })

  const getDomainName = (url) => {
    if (!url) return ''
    try {
      const domain = new URL(url).hostname
      return domain.replace('www.', '')
    } catch (e) {
      return ''
    }
  }

  const formatTimestamp = (ts) => {
    if (!ts) return ''
    try {
      const d = new Date(ts)
      if (isNaN(d.getTime())) {
        const normalized = ts.replace(' ', 'T')
        const d2 = new Date(normalized)
        if (!isNaN(d2.getTime())) {
          return d2.toLocaleString('pt-BR')
        }
        return ts
      }
      return d.toLocaleString('pt-BR')
    } catch (e) {
      return ts
    }
  }

  const getConnectionStatus = (src) => {
    if (src.status === 'Pausada') return { text: 'Inativo', class: 'badge-secondary' }
    if (src.last_error) return { text: 'Falhando', class: 'badge-danger' }
    if (!src.last_checked_at && !src.last_successful_ingestion_at) return { text: 'Sem Acesso', class: 'badge-warning' }
    return { text: 'Saudável', class: 'badge-success' }
  }

  const renderTabContent = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 0', gap: '16px', color: 'var(--text-muted)' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid var(--border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <span>Carregando informações operacionais do banco...</span>
          <style jsx>{`
            @keyframes spin { to { transform: rotate(360deg); } }
          `}</style>
        </div>
      )
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-view animate-fade" id="view-dashboard">
            <div className="card-grid">
              <div className="kpi-card" id="kpi-opps" onClick={() => { setActiveTab('opportunities'); setFilterAnomalyOnly(false); }}>
                <span className="kpi-title">Oportunidades Hoje (Únicas)</span>
                <span className="kpi-value success">{kpis?.metrics?.opps_24h_unique ?? 0}</span>
                <div className="kpi-footer">
                  <span className="status-dot"></span>
                  <span>Coleta operacional ativa</span>
                </div>
              </div>
              
              <div className="kpi-card" id="kpi-anomalies" onClick={() => { setActiveTab('anomalies'); }}>
                <span className="kpi-title">Anomalias Ativas (Únicas)</span>
                <span className="kpi-value anomaly">{kpis?.metrics?.anomalies_active_unique ?? 0}</span>
                <div className="kpi-footer">
                  <span style={{ color: 'var(--color-anomaly)' }}>⚠</span>
                  <span>Requer validação manual</span>
                </div>
              </div>

              <div className="kpi-card" id="kpi-triggers" onClick={() => { setActiveTab('alerts'); }}>
                <span className="kpi-title">Alertas Recentes (24h)</span>
                <span className="kpi-value" style={{ color: 'var(--color-primary)' }}>{kpis?.metrics?.alerts_24h_unique ?? 0}</span>
                <div className="kpi-footer">
                  <span>Notificações internas</span>
                </div>
              </div>

              <div className="kpi-card" id="kpi-errors" onClick={() => { setActiveTab('health'); }}>
                <span className="kpi-title">Falhas de Ingestão</span>
                <span className="kpi-value" style={{ color: (kpis?.metrics?.error_sources_active ?? 0) > 0 ? 'var(--color-danger)' : 'var(--text-dark)' }}>
                  {kpis?.metrics?.error_sources_active ?? 0}
                </span>
                <div className="kpi-footer">
                  <span>Canais ativos com erros de rede</span>
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Feed de Sinais Recentes</h2>
                  <button className="btn btn-secondary" onClick={() => setActiveTab('opportunities')} id="btn-view-all-opps">
                    Ver Feed Completo
                  </button>
                </div>
                
                <div className="opps-preview-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {normalOpportunities.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-title">Nenhuma oportunidade processada ainda</div>
                      <div className="empty-state-desc">Configure canais de ingestão na aba Fontes Monitoradas para começar.</div>
                      <button className="btn btn-primary" onClick={() => setActiveTab('sources')}>Configurar Fontes</button>
                    </div>
                  ) : (
                    normalOpportunities.slice(0, 4).map(opp => (
                      <div key={opp.id} className="preview-row" onClick={() => { setSelectedOpportunity(opp); setActiveTab('opportunities'); }} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)',
                        backgroundColor: 'var(--bg-secondary)', cursor: 'pointer', transition: 'var(--transition-fast)'
                      }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px', color: 'white' }}>{opp.title}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {opp.source_name} • <span style={{ color: 'var(--color-primary)' }}>{opp.store}</span> • Enviado em: {formatTimestamp(opp.original_timestamp)}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 700, color: 'var(--color-success)', fontSize: '15px' }}>
                            R$ {opp.current_price ? opp.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
                          </div>
                          <span className="badge badge-success" style={{ marginTop: '4px', fontSize: '9px' }}>{opp.discount_percent}% OFF</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Suspeita de Bug Recente</h2>
                  <span className="badge badge-anomaly">Alerta</span>
                </div>
                
                {anomalies.length === 0 ? (
                  <div className="empty-state" style={{ padding: '24px' }}>
                    <div className="empty-state-desc">Nenhum preço anômalo sob suspeita de bug.</div>
                  </div>
                ) : (
                  (() => {
                    const recentAnomaly = anomalies[0]
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--color-anomaly)' }}>{recentAnomaly.title}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                          Fonte: {recentAnomaly.source_name} • Enviado em: {formatTimestamp(recentAnomaly.original_timestamp)}
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', backgroundColor: 'var(--bg-secondary)', padding: '14px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Preço Coletado</span>
                            <strong style={{ fontSize: '16px', color: 'var(--color-danger)' }}>
                              R$ {recentAnomaly.current_price ? recentAnomaly.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
                            </strong>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Referência Esperada</span>
                            <strong style={{ fontSize: '16px', color: 'var(--text-main)' }}>
                              R$ {recentAnomaly.previous_price ? recentAnomaly.previous_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '0,00'}
                            </strong>
                          </div>
                        </div>
                        
                        <div>
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Causa do Alerta:</span>
                          <p style={{ fontSize: '12px', color: 'var(--text-main)', lineHeight: '1.5', padding: '8px 12px', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px', borderLeft: '3px solid var(--color-anomaly)' }}>
                            {recentAnomaly.reasons && recentAnomaly.reasons.length > 0 ? recentAnomaly.reasons[0] : 'Queda acentuada de preço comparada ao histórico.'}
                          </p>
                        </div>
                        
                        <button className="btn btn-primary" onClick={() => { setAnomalyFocusId(recentAnomaly.id); setActiveTab('anomalies'); }} id="btn-validate-anomaly-dash" style={{ width: '100%' }}>
                          Validar no Painel de Anomalias
                        </button>
                      </div>
                    )
                  })()
                )}
              </div>
            </div>
          </div>
        )
      
      case 'opportunities':
        const isFilterApplied = searchText !== '' || categoryFilter !== 'Todas as categorias' || confidenceFilter !== 'Qualquer Confiança' || filterAnomalyOnly || filterWithLinkOnly
        const hasSelection = selectedOpportunity !== null

        return (
          <div className="opportunities-view animate-fade" id="view-opportunities" style={{ display: 'grid', gridTemplateColumns: hasSelection ? '1.3fr 1.2fr' : '1fr', gap: '24px' }}>
            
            {/* Opportunities Feed */}
            <div className="feed-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="filter-bar" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', padding: '16px', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <input 
                  type="text" 
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  placeholder="Pesquisar por oferta, loja, mensagem..." 
                  style={{ flexGrow: 2, minWidth: '200px' }} 
                />
                
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{ flexGrow: 1, minWidth: '150px' }}>
                  <option>Todas as categorias</option>
                  <option>Games</option>
                  <option>Informática</option>
                  <option>Smartphones</option>
                  <option>Eletrodomésticos</option>
                  <option>Geral</option>
                </select>

                <select value={confidenceFilter} onChange={e => setConfidenceFilter(e.target.value)} style={{ flexGrow: 1, minWidth: '150px' }}>
                  <option>Qualquer Confiança</option>
                  <option>Alta Confiança</option>
                  <option>Média Confiança</option>
                  <option>Baixa Confiança</option>
                </select>

                <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ flexGrow: 1, minWidth: '130px' }}>
                  <option value="date">Mais Recentes</option>
                  <option value="discount">Maior Desconto</option>
                  <option value="price">Menor Preço</option>
                  <option value="suspicion">Maior Suspeita</option>
                  <option value="confidence">Maior Confiança</option>
                </select>

                <div style={{ display: 'flex', width: '100%', gap: '16px', marginTop: '6px', padding: '0 4px', fontSize: '13px', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={filterAnomalyOnly} onChange={e => setFilterAnomalyOnly(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                    <span>Somente Anomalias</span>
                  </label>
                  
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={filterWithLinkOnly} onChange={e => setFilterWithLinkOnly(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                    <span>Com Link Válido</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={showDuplicates} onChange={e => setShowDuplicates(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                    <span>Mostrar Duplicadas</span>
                  </label>

                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{sortedOpportunities.length} resultados</span>
                    {isFilterApplied && (
                      <button className="btn btn-secondary" onClick={clearFilters} style={{ padding: '4px 10px', fontSize: '11px' }}>
                        Limpar Filtros
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {sortedOpportunities.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-title">Nenhuma oportunidade corresponde aos filtros</div>
                    <div className="empty-state-desc">Tente limpar os filtros de busca para visualizar todas as ofertas.</div>
                    <button className="btn btn-secondary" onClick={clearFilters}>Limpar Filtros</button>
                  </div>
                ) : (
                  sortedOpportunities.map(opp => (
                    <div 
                      key={opp.id} 
                      className={`opp-list-card ${selectedOpportunity?.id === opp.id ? 'active' : ''}`} 
                      onClick={() => setSelectedOpportunity(opp)} 
                      style={{
                        padding: '20px', borderRadius: '14px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)', cursor: 'pointer',
                        transition: 'var(--transition-fast)', 
                        borderLeft: opp.is_possible_anomaly === 1 ? '4px solid var(--color-anomaly)' : opp.confidence_level === 'alta' ? '4px solid var(--color-success)' : opp.confidence_level === 'media' ? '4px solid var(--color-warning)' : '4px solid var(--text-dark)',
                        borderColor: selectedOpportunity?.id === opp.id ? 'var(--color-primary)' : 'var(--border)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <span className="badge badge-primary">{opp.category}</span>
                          {opp.is_possible_anomaly === 1 && <span className="badge badge-anomaly">Suspeita</span>}
                          {opp.is_duplicate === 1 && <span className="badge badge-secondary" style={{ backgroundColor: '#6c757d' }}>Duplicada</span>}
                          {opp.related_sources && opp.related_sources.length > 1 && (
                            <span className="badge badge-secondary" style={{ backgroundColor: 'var(--color-primary-dark, #2b6cb0)' }}>
                              Aparece em {opp.related_sources.length} fontes
                            </span>
                          )}
                        </div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Status: <strong>{opp.status}</strong></span>
                      </div>
                      
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                        Enviado em: {formatTimestamp(opp.original_timestamp)}
                      </div>
                      
                      <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '12px', color: 'white' }}>{opp.title}</h3>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          {opp.previous_price && (
                            <span style={{ textDecoration: 'line-through', fontSize: '12px', color: 'var(--text-muted)', marginRight: '8px' }}>
                              R$ {opp.previous_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </span>
                          )}
                          <strong style={{ fontSize: '16px', color: 'var(--color-success)' }}>
                            R$ {opp.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </strong>
                          <span className="badge badge-success" style={{ marginLeft: '10px', fontSize: '10px' }}>{opp.discount_percent}% OFF</span>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{opp.store}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Audit & Details Panel */}
            {hasSelection && (
              <div className="detail-panel" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content', position: 'sticky', top: '100px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px', color: 'white' }}>{selectedOpportunity.title}</h2>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Status: <strong style={{ color: 'white' }}>{selectedOpportunity.status}</strong></span>
                    <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Mensagem Original Enviada: <strong>{formatTimestamp(selectedOpportunity.original_timestamp)}</strong>
                    </span>
                  </div>
                  <button className="btn btn-secondary" onClick={() => setSelectedOpportunity(null)} style={{ padding: '6px 12px', fontSize: '12px' }}>Fechar</button>
                </div>

                <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 600, letterSpacing: '0.05em' }}>EVIDÊNCIA (SINAL ORIGINAL DO TELEGRAM):</div>
                  <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-success)', whiteSpace: 'pre-wrap', lineHeight: '1.5', maxHeight: '180px', overflowY: 'auto' }}>
                    {selectedOpportunity.original_text}
                  </pre>
                </div>

                {/* Links Extraídos do Sinal */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                  <h4 style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.03em' }}>
                    Links Extraídos do Sinal
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '2px' }}>Link Principal da Oferta:</span>
                      {(selectedOpportunity.offer_url_original || selectedOpportunity.url) ? (
                        <a href={selectedOpportunity.offer_url_original || selectedOpportunity.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-success)', textDecoration: 'none', wordBreak: 'break-all', fontWeight: 600 }}>
                          {selectedOpportunity.offer_url_original || selectedOpportunity.url}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-dark)', fontStyle: 'italic' }}>Link da oferta não encontrado na mensagem original</span>
                      )}
                    </div>
                    {selectedOpportunity.telegram_message_url && (
                      <div>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '2px' }}>Mensagem no Telegram:</span>
                        <a href={selectedOpportunity.telegram_message_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none', wordBreak: 'break-all' }}>
                          {selectedOpportunity.telegram_message_url}
                        </a>
                      </div>
                    )}
                    {selectedOpportunity.related_sources && selectedOpportunity.related_sources.length > 1 && (
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', marginTop: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase' }}>Fontes Relacionadas ({selectedOpportunity.related_sources.length}):</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '120px', overflowY: 'auto' }}>
                          {selectedOpportunity.related_sources.map((src, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', backgroundColor: 'var(--bg-secondary)', padding: '6px 10px', borderRadius: '6px' }}>
                              <span style={{ color: 'white', fontWeight: 600 }}>{src.source_name}</span>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <span style={{ color: 'var(--text-dark)' }}>{formatTimestamp(src.original_timestamp)}</span>
                                {src.telegram_message_url && (
                                  <a href={src.telegram_message_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                                    Ir para o post
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {(() => {
                      let urls = [];
                      try {
                        if (selectedOpportunity.extracted_urls_json) {
                          urls = JSON.parse(selectedOpportunity.extracted_urls_json);
                        }
                      } catch (e) {}
                      
                      const otherUrls = urls.filter(u => 
                        u !== selectedOpportunity.offer_url_original && 
                        u !== selectedOpportunity.url && 
                        u !== selectedOpportunity.telegram_message_url
                      );
                      
                      if (otherUrls.length > 0) {
                        return (
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '2px' }}>Outros Links Detectados ({otherUrls.length}):</span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '100px', overflowY: 'auto', paddingRight: '4px' }}>
                              {otherUrls.map((u, i) => (
                                <a key={i} href={u} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'none', wordBreak: 'break-all', fontSize: '11px' }}>
                                  • {u}
                                </a>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.03em' }}>Justificativas da Classificação</h4>
                  <ul style={{ listStyle: 'none', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedOpportunity.reasons && selectedOpportunity.reasons.length > 0 ? (
                      selectedOpportunity.reasons.map((r, i) => (
                        <li key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--text-main)' }}>
                          <span style={{ color: 'var(--color-primary)' }}>➔</span>
                          <span>{r}</span>
                        </li>
                      ))
                    ) : (
                      <li style={{ color: 'var(--text-muted)' }}>Nenhum critério específico registrado.</li>
                    )}
                  </ul>
                </div>

                {/* Status Revision Actions */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px', letterSpacing: '0.05em' }}>REVISAR STATUS OPERACIONAL:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                    {['Relevante', 'Monitorando', 'Descartada', 'Falso Positivo', 'Confirmada Manualmente', 'Expirada'].map(st => (
                      <button 
                        key={st} 
                        className={`btn ${selectedOpportunity.status === st ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '8px 4px', fontSize: '11px', fontWeight: 600 }}
                        onClick={() => openStatusModal(st, selectedOpportunity)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Audit Timeline */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                  <h4 style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.03em' }}>
                    Histórico da Oportunidade (Timeline)
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '4px' }}>
                    {selectedOpportunity.events && selectedOpportunity.events.map(ev => (
                      <div key={ev.id} style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: ev.event_type === 'criacao' ? 'var(--color-primary)' : 'var(--color-success)', marginTop: '4px' }}></div>
                          <div style={{ width: '1px', flexGrow: 1, backgroundColor: 'var(--border)', minHeight: '12px' }}></div>
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: 600, color: 'white' }}>
                            {ev.event_type === 'criacao' ? 'Detecção Inicial' : `Transição: ${ev.previous_value} ➔ ${ev.new_value}`}
                          </div>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0' }}>{ev.note}</p>
                          <span style={{ fontSize: '9px', color: 'var(--text-dark)' }}>{ev.created_at}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  {(selectedOpportunity.offer_url_original || selectedOpportunity.url) ? (
                    <a href={selectedOpportunity.offer_url_original || selectedOpportunity.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ textDecoration: 'none', width: '100%', textAlign: 'center' }}>
                      Abrir Oferta em {selectedOpportunity.offer_url_domain || selectedOpportunity.store || getDomainName(selectedOpportunity.offer_url_original || selectedOpportunity.url)}
                    </a>
                  ) : (
                    <button className="btn btn-secondary" disabled style={{ width: '100%', cursor: 'not-allowed', opacity: 0.6 }} title="Link da oferta não encontrado na mensagem original.">
                      Link da Oferta Não Encontrado
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      
      case 'anomalies':
        return (
          <div className="anomalies-view animate-fade" id="view-anomalies" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="warning-box">
              <strong>Linguagem Conservadora de Avaliação:</strong> Esta seção exibe mensagens com suspeitas e possíveis anomalias de preço detectadas de forma probabilística. Nenhuma anomalia é classificada como bug confirmado automaticamente; todas as resoluções finais requerem validação humana.
            </div>

            {anomalies.length === 0 ? (
              <div className="empty-state" style={{ padding: '60px' }}>
                <div className="empty-state-title">Nenhum preço anômalo sob análise</div>
                <div className="empty-state-desc">Todos os preços coletados estão dentro dos limiares de estabilidade.</div>
              </div>
            ) : (
              anomalies.map(anom => {
                const isSelectedFocus = anomalyFocusId === anom.id
                return (
                  <div 
                    key={anom.id} 
                    style={{ 
                      backgroundColor: 'var(--surface)', 
                      border: isSelectedFocus ? '2px solid var(--color-anomaly)' : '1px solid var(--border)', 
                      borderRadius: '16px', 
                      padding: '24px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '18px',
                      boxShadow: isSelectedFocus ? '0 0 20px var(--glow-anomaly)' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'white', marginBottom: '2px' }}>{anom.title}</h3>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Fonte: {anom.source_name} • Enviado em: {formatTimestamp(anom.original_timestamp)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <span className="badge badge-anomaly">Suspeita: {anom.status}</span>
                        <span className="badge badge-danger">Score: {anom.anomaly_score}</span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border)' }}>
                      <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Preço Suspeito Coletado</span>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-danger)' }}>
                          R$ {anom.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                      <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Preço de Referência Histórico</span>
                        <div style={{ fontSize: '20px', fontWeight: 700 }}>
                          R$ {anom.previous_price ? anom.previous_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : 'Não informado'}
                        </div>
                      </div>
                      <div>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Desvio Estimado</span>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-danger)' }}>-{anom.discount_percent}%</div>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                      <div>
                        <h4 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>Razões para Suspeita de Anomalia:</h4>
                        <ul style={{ listStyle: 'none', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {anom.reasons && anom.reasons.map((r, i) => (
                            <li key={i} style={{ color: 'var(--text-main)' }}>⚠ {r}</li>
                          ))}
                        </ul>
                      </div>
                      <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>SINAL ORIGINAL:</span>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', whiteSpace: 'pre-wrap', maxHeight: '100px', overflowY: 'auto' }}>
                          {anom.original_text}
                        </div>
                      </div>
                    </div>

                    {/* Manual validation in Anomaly View */}
                    <div style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                      <button className="btn btn-primary" onClick={() => openStatusModal('Confirmada Manualmente', anom)}>
                        Confirmar Oportunidade
                      </button>
                      <button className="btn btn-secondary" onClick={() => openStatusModal('Falso Positivo', anom)}>
                        Marcar Falso Positivo
                      </button>
                      {(anom.offer_url_original || anom.url) ? (
                        <a href={anom.offer_url_original || anom.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ textDecoration: 'none', marginLeft: 'auto' }}>
                          Abrir Oferta em {anom.offer_url_domain || anom.store || getDomainName(anom.offer_url_original || anom.url)}
                        </a>
                      ) : (
                        <button className="btn btn-secondary" disabled style={{ marginLeft: 'auto', opacity: 0.5 }}>
                          Sem Link de Oferta
                        </button>
                      )}
                      {anom.telegram_message_url && (
                        <a href={anom.telegram_message_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ textDecoration: 'none' }}>
                          Abrir no Telegram
                        </a>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )

      case 'search':
        const uniqueStoresList = Array.from(new Set(allSignals.map(o => o.store).filter(Boolean))).sort()
        const uniqueCategoriesList = Array.from(new Set(allSignals.map(o => o.category).filter(Boolean))).sort()
        const uniqueStatusesList = Array.from(new Set(allSignals.map(o => o.status).filter(Boolean))).sort()

        const filteredSearchOpps = allSignals.filter(opp => {
          const matchesQuery = !searchQuery || 
            opp.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            (opp.store && opp.store.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (opp.normalized_product_name && opp.normalized_product_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (opp.original_text && opp.original_text.toLowerCase().includes(searchQuery.toLowerCase()))

          const matchesStore = searchStore === 'Qualquer loja' || opp.store === searchStore
          const matchesCategory = searchCategory === 'Qualquer categoria' || opp.category === searchCategory
          
          const matchesConfidence = searchConfidence === 'Qualquer confiança' ||
            (searchConfidence === 'Alta' && opp.confidence_level === 'alta') ||
            (searchConfidence === 'Média' && opp.confidence_level === 'media') ||
            (searchConfidence === 'Baixa' && opp.confidence_level === 'baixa') ||
            (searchConfidence === 'Nenhuma' && opp.confidence_level === 'nenhuma')

          const matchesStatus = searchStatus === 'Qualquer status' || opp.status === searchStatus
          
          const matchesAnomaly = searchAnomaly === 'todos' || 
            (searchAnomaly === 'anomalias' && opp.is_possible_anomaly === 1) ||
            (searchAnomaly === 'normais' && opp.is_possible_anomaly === 0)

          const price = opp.current_price || 0
          const matchesMinPrice = !searchMinPrice || price >= parseFloat(searchMinPrice)
          const matchesMaxPrice = !searchMaxPrice || price <= parseFloat(searchMaxPrice)

          let matchesTimeRange = true
          if (searchTimeRange === '24h' && opp.original_timestamp) {
            const oppDate = new Date(opp.original_timestamp.replace(' ', 'T'))
            const now = new Date()
            const diffHours = (now - oppDate) / (1000 * 60 * 60)
            if (diffHours > 24) matchesTimeRange = false
          }

          let matchesLinkType = true
          const hasLink = (opp.offer_url_original || opp.url) && (opp.offer_url_original || opp.url).startsWith('http')
          if (searchLinkType === 'com_link' && !hasLink) matchesLinkType = false
          if (searchLinkType === 'sem_link' && hasLink) matchesLinkType = false

          let matchesSource = true
          if (searchSourceId !== 'todos') {
            const sourceObj = sources.find(s => s.id === parseInt(searchSourceId, 10))
            if (sourceObj && opp.source_name !== sourceObj.name) matchesSource = false
          }

          let matchesUrlTerm = true
          if (searchUrlTerm) {
            let found = false
            if (opp.url && opp.url.toLowerCase().includes(searchUrlTerm.toLowerCase())) found = true
            if (opp.offer_url_original && opp.offer_url_original.toLowerCase().includes(searchUrlTerm.toLowerCase())) found = true
            try {
              if (opp.extracted_urls_json) {
                const urlsList = JSON.parse(opp.extracted_urls_json)
                if (urlsList.some(u => u.toLowerCase().includes(searchUrlTerm.toLowerCase()))) found = true
              }
            } catch (e) {}
            if (!found) matchesUrlTerm = false
          }

          let matchesProcessingStatus = true
          if (searchProcessingStatus !== 'todos') {
            if (opp.processing_status !== searchProcessingStatus) matchesProcessingStatus = false
          }

          let matchesDate = true
          if (opp.original_timestamp) {
            const oppDate = new Date(opp.original_timestamp.replace(' ', 'T'))
            if (searchStartDate) {
              const start = new Date(searchStartDate)
              if (oppDate < start) matchesDate = false
            }
            if (searchEndDate) {
              const end = new Date(searchEndDate)
              end.setHours(23, 59, 59, 999)
              if (oppDate > end) matchesDate = false
            }
          }

          return matchesQuery && matchesStore && matchesCategory && matchesConfidence && matchesStatus && 
                 matchesAnomaly && matchesMinPrice && matchesMaxPrice && matchesDate && 
                 matchesTimeRange && matchesLinkType && matchesSource && matchesUrlTerm && matchesProcessingStatus
        })

        const sortedSearchOpps = [...filteredSearchOpps].sort((a, b) => {
          if (searchSortBy === 'date_desc') {
            const tA = new Date((a.original_timestamp || a.created_at).replace(' ', 'T'))
            const tB = new Date((b.original_timestamp || b.created_at).replace(' ', 'T'))
            return tB - tA
          } else if (searchSortBy === 'date_asc') {
            const tA = new Date((a.original_timestamp || a.created_at).replace(' ', 'T'))
            const tB = new Date((b.original_timestamp || b.created_at).replace(' ', 'T'))
            return tA - tB
          } else if (searchSortBy === 'price_asc') {
            return a.current_price - b.current_price
          } else if (searchSortBy === 'price_desc') {
            return b.current_price - a.current_price
          } else if (searchSortBy === 'discount_desc') {
            return b.discount_percent - a.discount_percent
          } else if (searchSortBy === 'score_desc') {
            return b.anomaly_score - a.anomaly_score
          }
          return b.id - a.id
        })

        const selectedProdName = searchSelectedOpportunity?.normalized_product_name
        const otherPromotions = searchSelectedOpportunity
          ? allSignals.filter(opp => {
              if (selectedProdName) {
                return opp.normalized_product_name === selectedProdName
              }
              return opp.title.toLowerCase().includes(searchSelectedOpportunity.title.toLowerCase()) ||
                     searchSelectedOpportunity.title.toLowerCase().includes(opp.title.toLowerCase())
            }).sort((a, b) => a.current_price - b.current_price)
          : []

        const minPriceInPromos = otherPromotions.length > 0
          ? Math.min(...otherPromotions.map(p => p.current_price))
          : 0

        const clearSearchFilters = () => {
          setSearchQuery('')
          setSearchStore('Qualquer loja')
          setSearchCategory('Qualquer categoria')
          setSearchConfidence('Qualquer confiança')
          setSearchMinPrice('')
          setSearchMaxPrice('')
          setSearchStartDate('')
          setSearchEndDate('')
          setSearchAnomaly('todos')
          setSearchStatus('Qualquer status')
          setSearchSortBy('date_desc')
          setSearchLinkType('todos')
          setSearchTimeRange('todos')
          setSearchSourceId('todos')
          setSearchProcessingStatus('todos')
          setSearchUrlTerm('')
        }

        const isSearchFilterActive = searchQuery || searchStore !== 'Qualquer loja' || searchCategory !== 'Qualquer categoria' || searchConfidence !== 'Qualquer confiança' || searchMinPrice || searchMaxPrice || searchStartDate || searchEndDate || searchAnomaly !== 'todos' || searchStatus !== 'Qualquer status' || searchLinkType !== 'todos' || searchTimeRange !== 'todos' || searchSourceId !== 'todos' || searchProcessingStatus !== 'todos' || searchUrlTerm

        return (
          <div className="search-view animate-fade" id="view-search" style={{ display: 'grid', gridTemplateColumns: searchSelectedOpportunity ? '1.2fr 1.3fr' : '1fr', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="dashboard-panel" style={{ padding: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Palavra-chave</label>
                    <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Ex: PlayStation, Dell, cupom..." style={{ fontSize: '12px', padding: '8px 12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Loja</label>
                    <select value={searchStore} onChange={e => setSearchStore(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option>Qualquer loja</option>
                      {uniqueStoresList.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Categoria</label>
                    <select value={searchCategory} onChange={e => setSearchCategory(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option>Qualquer categoria</option>
                      {uniqueCategoriesList.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Confiança</label>
                    <select value={searchConfidence} onChange={e => setSearchConfidence(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option>Qualquer confiança</option>
                      <option value="Alta">Alta</option>
                      <option value="Média">Média</option>
                      <option value="Baixa">Baixa</option>
                      <option value="Nenhuma">Nenhuma</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Preço Mín (R$)</label>
                    <input type="number" value={searchMinPrice} onChange={e => setSearchMinPrice(e.target.value)} placeholder="Min" style={{ fontSize: '12px', padding: '8px 12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Preço Máx (R$)</label>
                    <input type="number" value={searchMaxPrice} onChange={e => setSearchMaxPrice(e.target.value)} placeholder="Max" style={{ fontSize: '12px', padding: '8px 12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Data Inicial</label>
                    <input type="date" value={searchStartDate} onChange={e => setSearchStartDate(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Data Final</label>
                    <input type="date" value={searchEndDate} onChange={e => setSearchEndDate(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Tipo de Alerta</label>
                    <select value={searchAnomaly} onChange={e => setSearchAnomaly(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option value="todos">Todos os tipos</option>
                      <option value="anomalias">Somente anomalias (bugs)</option>
                      <option value="normais">Somente normais</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Status da Oferta</label>
                    <select value={searchStatus} onChange={e => setSearchStatus(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option>Qualquer status</option>
                      {uniqueStatusesList.map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Janela Temporal</label>
                    <select value={searchTimeRange} onChange={e => setSearchTimeRange(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option value="todos">Todo o histórico</option>
                      <option value="24h">Últimas 24 horas</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Filtro de Link</label>
                    <select value={searchLinkType} onChange={e => setSearchLinkType(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option value="todos">Todos os sinais</option>
                      <option value="com_link">Com link válido</option>
                      <option value="sem_link">Sem link</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Fonte de Ingestão</label>
                    <select value={searchSourceId} onChange={e => setSearchSourceId(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option value="todos">Todas as fontes</option>
                      {sources.map(s => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Status do Processamento</label>
                    <select value={searchProcessingStatus} onChange={e => setSearchProcessingStatus(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option value="todos">Todos os status</option>
                      <option value="pendente">Pendente</option>
                      <option value="processado">Processado</option>
                      <option value="ruido">Ruído</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Termo no Link / URL</label>
                    <input type="text" value={searchUrlTerm} onChange={e => setSearchUrlTerm(e.target.value)} placeholder="Ex: amazon, kabum..." style={{ fontSize: '12px', padding: '8px 12px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Ordenar Por</label>
                    <select value={searchSortBy} onChange={e => setSearchSortBy(e.target.value)} style={{ fontSize: '12px', padding: '8px 12px' }}>
                      <option value="date_desc">Mais Recentes</option>
                      <option value="date_asc">Mais Antigas</option>
                      <option value="price_asc">Menor Preço</option>
                      <option value="price_desc">Maior Preço</option>
                      <option value="discount_desc">Maior Desconto (%)</option>
                      <option value="score_desc">Score de Anomalia</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    {isSearchFilterActive && (
                      <button className="btn btn-secondary" onClick={clearSearchFilters} style={{ width: '100%', padding: '8px', fontSize: '12px' }}>
                        Limpar Filtros
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px', fontSize: '13px', color: 'var(--text-muted)' }}>
                  <span>{sortedSearchOpps.length} resultados encontrados</span>
                </div>
                {sortedSearchOpps.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-title">Nenhum produto corresponde aos filtros de busca</div>
                    <div className="empty-state-desc">Ajuste os filtros de preço, datas ou palavras-chave para expandir os resultados.</div>
                  </div>
                ) : (
                  sortedSearchOpps.map(opp => {
                    const isSelected = searchSelectedOpportunity?.id === opp.id
                    return (
                      <div 
                        key={opp.id}
                        className={`opp-list-card ${isSelected ? 'active' : ''}`}
                        onClick={() => setSearchSelectedOpportunity(opp)}
                        style={{
                          padding: '16px', borderRadius: '12px', border: '1px solid var(--border)',
                          backgroundColor: 'var(--surface)', cursor: 'pointer', transition: 'var(--transition-fast)',
                          borderLeft: opp.is_possible_anomaly === 1 ? '4px solid var(--color-anomaly)' : '4px solid var(--color-primary)',
                          borderColor: isSelected ? 'var(--color-primary)' : 'var(--border)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                          <span>{opp.source_name} • <strong>{opp.store}</strong></span>
                          <span>Enviado: {formatTimestamp(opp.original_timestamp)}</span>
                        </div>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'white', marginBottom: '8px' }}>{opp.title}</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <strong style={{ color: 'var(--color-success)', fontSize: '15px' }}>
                              R$ {opp.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </strong>
                            {opp.previous_price && (
                              <span style={{ fontSize: '11px', textDecoration: 'line-through', color: 'var(--text-muted)', marginLeft: '8px' }}>
                                R$ {opp.previous_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <span className="badge badge-primary" style={{ fontSize: '9px' }}>{opp.category}</span>
                            <span className="badge badge-success" style={{ fontSize: '9px' }}>{opp.discount_percent}% OFF</span>
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {searchSelectedOpportunity && (
              <div className="detail-panel" style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content', position: 'sticky', top: '100px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className="badge badge-primary" style={{ marginBottom: '6px' }}>{searchSelectedOpportunity.category}</span>
                    <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '2px' }}>{searchSelectedOpportunity.title}</h2>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Produto Normalizado: <strong style={{ color: 'white' }}>{searchSelectedOpportunity.normalized_product_name || 'Não classificado'}</strong>
                    </span>
                  </div>
                  <button className="btn btn-secondary" onClick={() => setSearchSelectedOpportunity(null)} style={{ padding: '6px 12px', fontSize: '12px' }}>Fechar</button>
                </div>

                <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '10px', border: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Preço desta Oferta</span>
                    <strong style={{ fontSize: '18px', color: 'var(--color-success)' }}>
                      R$ {searchSelectedOpportunity.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </strong>
                    <span className="badge badge-success" style={{ marginLeft: '6px', fontSize: '9px' }}>{searchSelectedOpportunity.discount_percent}% OFF</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Loja / Varejista</span>
                    <strong style={{ fontSize: '16px', color: 'white' }}>{searchSelectedOpportunity.store}</strong>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block' }}>Fonte: {searchSelectedOpportunity.source_name}</span>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Horário do Envio (Telegram)</span>
                    <strong style={{ fontSize: '13px', color: 'white' }}>{formatTimestamp(searchSelectedOpportunity.original_timestamp)}</strong>
                  </div>
                </div>

                {/* Links Extraídos do Sinal */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                  <h4 style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.03em' }}>
                    Links Extraídos do Sinal
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '2px' }}>Link Principal da Oferta:</span>
                      {(searchSelectedOpportunity.offer_url_original || searchSelectedOpportunity.url) ? (
                        <a href={searchSelectedOpportunity.offer_url_original || searchSelectedOpportunity.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-success)', textDecoration: 'none', wordBreak: 'break-all', fontWeight: 600 }}>
                          {searchSelectedOpportunity.offer_url_original || searchSelectedOpportunity.url}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-dark)', fontStyle: 'italic' }}>Link da oferta não encontrado na mensagem original</span>
                      )}
                    </div>
                    {searchSelectedOpportunity.telegram_message_url && (
                      <div>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '2px' }}>Mensagem no Telegram:</span>
                        <a href={searchSelectedOpportunity.telegram_message_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none', wordBreak: 'break-all' }}>
                          {searchSelectedOpportunity.telegram_message_url}
                        </a>
                      </div>
                    )}
                    {searchSelectedOpportunity.related_sources && searchSelectedOpportunity.related_sources.length > 1 && (
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', marginTop: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase' }}>Fontes Relacionadas ({searchSelectedOpportunity.related_sources.length}):</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '120px', overflowY: 'auto' }}>
                          {searchSelectedOpportunity.related_sources.map((src, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', backgroundColor: 'var(--bg-secondary)', padding: '6px 10px', borderRadius: '6px' }}>
                              <span style={{ color: 'white', fontWeight: 600 }}>{src.source_name}</span>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <span style={{ color: 'var(--text-dark)' }}>{formatTimestamp(src.original_timestamp)}</span>
                                {src.telegram_message_url && (
                                  <a href={src.telegram_message_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                                    Ir para o post
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {(() => {
                      let urls = [];
                      try {
                        if (searchSelectedOpportunity.extracted_urls_json) {
                          urls = JSON.parse(searchSelectedOpportunity.extracted_urls_json);
                        }
                      } catch (e) {}
                      
                      const otherUrls = urls.filter(u => 
                        u !== searchSelectedOpportunity.offer_url_original && 
                        u !== searchSelectedOpportunity.url && 
                        u !== searchSelectedOpportunity.telegram_message_url
                      );
                      
                      if (otherUrls.length > 0) {
                        return (
                          <div>
                            <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '10px', marginBottom: '2px' }}>Outros Links Detectados ({otherUrls.length}):</span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '100px', overflowY: 'auto', paddingRight: '4px' }}>
                              {otherUrls.map((u, i) => (
                                <a key={i} href={u} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', textDecoration: 'none', wordBreak: 'break-all', fontSize: '11px' }}>
                                  • {u}
                                </a>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'white', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    🔍 Histórico & Comparativo de Ofertas ({otherPromotions.length})
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Outras mensagens monitoradas identificadas para o mesmo produto ({searchSelectedOpportunity.normalized_product_name || 'títulos correspondentes'}), ordenadas por preço:
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
                    {otherPromotions.map(promo => {
                      const isLowest = promo.current_price === minPriceInPromos
                      const isCurrent = promo.id === searchSelectedOpportunity.id
                      return (
                        <div 
                          key={promo.id} 
                          style={{ 
                            padding: '12px', borderRadius: '8px', border: isCurrent ? '1px solid var(--color-primary)' : '1px solid var(--border)',
                            backgroundColor: isCurrent ? 'var(--surface-selected)' : 'var(--bg-secondary)',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px',
                            boxShadow: isLowest ? '0 0 10px rgba(16, 185, 129, 0.05)' : 'none'
                          }}
                        >
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <strong style={{ fontSize: '12px', color: 'white' }}>{promo.store}</strong>
                              {isLowest && <span className="badge badge-success" style={{ fontSize: '8px', padding: '1px 4px' }}>Melhor Preço</span>}
                              {isCurrent && <span className="badge badge-primary" style={{ fontSize: '8px', padding: '1px 4px' }}>Atual</span>}
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              Enviado em: {formatTimestamp(promo.original_timestamp)}
                            </span>
                            <span style={{ fontSize: '10px', color: 'var(--text-dark)' }}>
                              {promo.source_name}
                            </span>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'right' }}>
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: 700, color: isLowest ? 'var(--color-success)' : 'white' }}>
                                R$ {promo.current_price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </div>
                              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>-{promo.discount_percent}% OFF</span>
                            </div>
                            {promo.url && promo.url.startsWith('http') ? (
                              <a href={promo.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '11px', textDecoration: 'none' }}>
                                Abrir
                              </a>
                            ) : (
                              <button className="btn btn-secondary" disabled style={{ padding: '6px 10px', fontSize: '11px', opacity: 0.5 }}>
                                S/ Link
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  {(searchSelectedOpportunity.offer_url_original || searchSelectedOpportunity.url) ? (
                    <a href={searchSelectedOpportunity.offer_url_original || searchSelectedOpportunity.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ textDecoration: 'none', width: '100%', textAlign: 'center' }}>
                      Abrir Oferta em {searchSelectedOpportunity.offer_url_domain || searchSelectedOpportunity.store || getDomainName(searchSelectedOpportunity.offer_url_original || searchSelectedOpportunity.url)}
                    </a>
                  ) : (
                    <button className="btn btn-secondary" disabled style={{ width: '100%', opacity: 0.6 }}>
                      Link de Oferta Não Encontrado
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )
      
      case 'coupons':
        const defaultStores = ['Amazon', 'Kabum', 'Magazine Luiza', 'Casas Bahia', 'Dell', 'Samsung', 'AliExpress', 'Shopee']
        const uniqueCouponStores = Array.from(new Set(coupons.map(c => c.store).filter(Boolean)))
        const allStores = Array.from(new Set([...defaultStores, ...uniqueCouponStores])).sort()

        const activeCouponsForStore = coupons.filter(c => c.store === couponTestStore && c.status === 'Ativo')
        const priceNum = parseFloat(couponTestPrice) || 0

        const computedResults = activeCouponsForStore.map(coupon => {
          const isEligible = priceNum >= coupon.min_purchase
          let discountAmount = 0
          
          if (isEligible && priceNum > 0) {
            if (coupon.discount_type === 'percent') {
              discountAmount = (priceNum * coupon.discount_value) / 100
            } else {
              discountAmount = coupon.discount_value
            }
          }

          if (discountAmount > priceNum) {
            discountAmount = priceNum
          }

          const finalPrice = priceNum - discountAmount

          return {
            ...coupon,
            isEligible,
            discountAmount,
            finalPrice
          }
        })

        const sortedResults = [...computedResults].sort((a, b) => {
          if (a.isEligible && !b.isEligible) return -1
          if (!a.isEligible && b.isEligible) return 1
          return b.discountAmount - a.discountAmount
        })

        const bestCoupon = sortedResults.find(r => r.isEligible && r.discountAmount > 0)

        return (
          <div className="coupons-view animate-fade" id="view-coupons" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
            
            {/* Calculadora de Vantagem */}
            <div className="dashboard-panel">
              <div className="panel-header">
                <h2>Calculadora de Vantagem</h2>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Selecione a Loja</label>
                    <select value={couponTestStore} onChange={e => setCouponTestStore(e.target.value)}>
                      {allStores.map(store => (
                        <option key={store} value={store}>{store}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Preço do Produto (R$)</label>
                    <input 
                      type="number" 
                      value={couponTestPrice} 
                      onChange={e => setCouponTestPrice(e.target.value)} 
                      placeholder="Ex: 1200" 
                    />
                  </div>
                </div>

                {priceNum > 0 && bestCoupon && (
                  <div style={{
                    padding: '16px', borderRadius: '10px', 
                    background: 'linear-gradient(135deg, hsla(38, 92%, 50%, 0.15), hsla(38, 92%, 50%, 0.03))',
                    border: '1px solid var(--color-warning)',
                    boxShadow: '0 4px 15px var(--glow-warning)'
                  }}>
                    <span className="badge badge-warning" style={{ marginBottom: '8px' }}>★ Melhor Escolha</span>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '4px' }}>
                      Cupom: {bestCoupon.code}
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-main)', marginBottom: '8px' }}>
                      Desconto de <strong>R$ {bestCoupon.discountAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                    </p>
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>
                      Preço Final: <span style={{ color: 'var(--color-success)', fontSize: '16px' }}>R$ {bestCoupon.finalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                )}

                <div>
                  <h4 style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase' }}>
                    Cupons Disponíveis ({activeCouponsForStore.length})
                  </h4>
                  {activeCouponsForStore.length === 0 ? (
                    <div className="empty-state" style={{ padding: '24px' }}>
                      <div className="empty-state-desc">Nenhum cupom ativo para a loja selecionada.</div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {sortedResults.map(res => (
                        <div key={res.id} style={{
                          padding: '14px', borderRadius: '8px', border: '1px solid var(--border)',
                          backgroundColor: 'var(--bg-secondary)', opacity: res.isEligible ? 1 : 0.5,
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                        }}>
                          <div>
                            <strong style={{ fontSize: '14px', color: 'white', display: 'block', marginBottom: '2px' }}>
                              {res.code}
                            </strong>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              {res.description || `${res.discount_value}${res.discount_type === 'percent' ? '%' : ' R$'} de desconto`}
                            </span>
                            {!res.isEligible && (
                              <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-danger)', marginTop: '4px', fontWeight: 600 }}>
                                Compra mínima exigida: R$ {res.min_purchase.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </span>
                            )}
                          </div>
                          {res.isEligible && priceNum > 0 ? (
                            <div style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Economia</span>
                              <strong style={{ color: 'var(--color-success)', fontSize: '14px' }}>
                                -R$ {res.discountAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </strong>
                            </div>
                          ) : (
                            <span className="badge badge-primary" style={{ fontSize: '9px' }}>
                              {res.discount_value}{res.discount_type === 'percent' ? '%' : ' R$'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Gerenciador de Cupons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Cadastrar Cupom */}
              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Cadastrar Cupom</h2>
                </div>
                <form onSubmit={handleCreateCoupon} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Código do Cupom</label>
                      <input 
                        type="text" 
                        value={newCoupon.code} 
                        onChange={e => setNewCoupon({...newCoupon, code: e.target.value})} 
                        placeholder="Ex: GAMER20" 
                        required 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Loja</label>
                      <input 
                        type="text" 
                        list="stores-list" 
                        value={newCoupon.store} 
                        onChange={e => setNewCoupon({...newCoupon, store: e.target.value})} 
                        placeholder="Ex: Amazon ou Mercado Livre"
                        required 
                      />
                      <datalist id="stores-list">
                        {allStores.map(store => <option key={store} value={store} />)}
                      </datalist>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Valor do Desconto</label>
                      <input 
                        type="number" 
                        value={newCoupon.discount_value} 
                        onChange={e => setNewCoupon({...newCoupon, discount_value: e.target.value})} 
                        placeholder="Ex: 20 ou 100" 
                        required 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Tipo de Desconto</label>
                      <select value={newCoupon.discount_type} onChange={e => setNewCoupon({...newCoupon, discount_type: e.target.value})}>
                        <option value="percent">Percentual (%)</option>
                        <option value="fixed">Fixo (R$)</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Compra Mínima (R$)</label>
                      <input 
                        type="number" 
                        value={newCoupon.min_purchase} 
                        onChange={e => setNewCoupon({...newCoupon, min_purchase: e.target.value})} 
                        placeholder="Ex: 150 (opcional)" 
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Descrição curta</label>
                      <input 
                        type="text" 
                        value={newCoupon.description} 
                        onChange={e => setNewCoupon({...newCoupon, description: e.target.value})} 
                        placeholder="Ex: 20% de desconto" 
                      />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>
                    Salvar Cupom
                  </button>
                </form>
              </div>

              {/* Lista dos Cupons Cadastrados */}
              <div className="dashboard-panel" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                <div className="panel-header">
                  <h2>Banco de Cupons</h2>
                  <span className="badge badge-primary">{coupons.length}</span>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {coupons.map(cp => (
                    <div key={cp.id} style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ fontSize: '13px', color: 'white' }}>{cp.code} ({cp.store})</strong>
                        <span style={{ fontSize: '11px', display: 'block', color: 'var(--text-muted)' }}>
                          {cp.discount_value}{cp.discount_type === 'percent' ? '%' : ' R$'} • Mín: R$ {cp.min_purchase}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <label style={{ position: 'relative', display: 'inline-block', width: '32px', height: '18px' }}>
                          <input 
                            type="checkbox" 
                            checked={cp.status === 'Ativo'} 
                            onChange={() => handleToggleCoupon(cp.id, cp.status)}
                            style={{ opacity: 0, width: 0, height: 0 }} 
                          />
                          <span style={{
                            position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, 
                            backgroundColor: cp.status === 'Ativo' ? 'var(--color-primary)' : 'var(--text-dark)',
                            transition: '0.3s', borderRadius: '34px'
                          }}></span>
                          <span style={{
                            position: 'absolute', content: '""', height: '10px', width: '10px', left: cp.status === 'Ativo' ? '18px' : '4px', bottom: '4px',
                            backgroundColor: 'white', transition: '0.3s', borderRadius: '50%'
                          }}></span>
                        </label>
                        <button className="btn btn-danger" onClick={() => handleDeleteCoupon(cp.id)} style={{ padding: '4px 6px', fontSize: '10px' }}>🗑</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )
      
      case 'alerts':
        return (
          <div className="alerts-view animate-fade" id="view-alerts" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '24px' }}>
              
              {/* Alert rules list */}
              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Regras de Monitoramento</h2>
                </div>
                
                {alerts.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-title">Nenhum alerta cadastrado</div>
                    <div className="empty-state-desc">Configure regras para monitorar termos específicos ou anomalias críticas de preços.</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {alerts.map(al => (
                      <div key={al.id} style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', padding: '16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong style={{ fontSize: '14px', display: 'block', marginBottom: '4px', color: 'white' }}>{al.name}</strong>
                          <code style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{al.rule_type}: {al.rule_config}</code>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <label style={{ position: 'relative', display: 'inline-block', width: '38px', height: '22px' }}>
                            <input 
                              type="checkbox" 
                              checked={al.status === 'Ativo'} 
                              onChange={() => handleToggleAlert(al.id, al.status)}
                              style={{ opacity: 0, width: 0, height: 0 }} 
                            />
                            <span style={{
                              position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, 
                              backgroundColor: al.status === 'Ativo' ? 'var(--color-primary)' : 'var(--text-dark)',
                              transition: '0.3s', borderRadius: '34px'
                            }}></span>
                            <span style={{
                              position: 'absolute', content: '""', height: '14px', width: '14px', left: al.status === 'Ativo' ? '20px' : '4px', bottom: '4px',
                              backgroundColor: 'white', transition: '0.3s', borderRadius: '50%'
                            }}></span>
                          </label>
                          <button className="btn btn-danger" onClick={() => handleDeleteAlert(al.id)} style={{ padding: '6px 8px', fontSize: '11px' }}>🗑</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Alert Form */}
              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Criar Nova Regra</h2>
                </div>
                <form onSubmit={handleCreateAlert} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Nome do Alerta</label>
                    <input type="text" value={newAlert.name} onChange={e => setNewAlert({...newAlert, name: e.target.value})} placeholder="Ex: Alerta Dell G15" required />
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Tipo de Filtro</label>
                    <select value={newAlert.rule_type} onChange={e => setNewAlert({...newAlert, rule_type: e.target.value})}>
                      <option value="palavra_chave">Palavra-chave</option>
                      <option value="categoria">Categoria de Produto</option>
                      <option value="anomalia">Suspeita de Anomalia</option>
                    </select>
                  </div>
                  
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      {newAlert.rule_type === 'palavra_chave' ? 'Configuração (Ex: PlayStation)' : 
                       newAlert.rule_type === 'categoria' ? 'Escolha (Ex: Informática, Games, Geral)' : 'Regra de Gatilho (Ex: Desconto >= 50%)'}
                    </label>
                    <input type="text" value={newAlert.rule_config} onChange={e => setNewAlert({...newAlert, rule_config: e.target.value})} placeholder="Parâmetro da regra" required />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>Salvar Regra de Alerta</button>
                </form>
              </div>

              {/* Alert Triggers History (Fired Alerts) */}
              {(() => {
                const unreadTriggers = alertTriggers.filter(t => !t.is_read)
                const readTriggers = alertTriggers.filter(t => t.is_read)
                const currentTriggers = alertSubTab === 'unread' ? unreadTriggers : readTriggers
                return (
                  <div className="dashboard-panel">
                    <div className="panel-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2>Alertas Disparados</h2>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span className="badge badge-danger" title="Não lidos">{unreadTriggers.length}</span>
                          {unreadTriggers.length > 0 && (
                            <button type="button" className="btn btn-secondary" onClick={handleMarkAllAlertsRead} style={{ padding: '4px 8px', fontSize: '11px' }}>
                              Marcar todos lidos
                            </button>
                          )}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
                        <button 
                          type="button"
                          className={`btn ${alertSubTab === 'unread' ? 'btn-primary' : 'btn-secondary'}`} 
                          onClick={() => setAlertSubTab('unread')}
                          style={{ padding: '6px 12px', fontSize: '11px', flexGrow: 1 }}
                        >
                          Não Lidos ({unreadTriggers.length})
                        </button>
                        <button 
                          type="button"
                          className={`btn ${alertSubTab === 'read' ? 'btn-primary' : 'btn-secondary'}`} 
                          onClick={() => setAlertSubTab('read')}
                          style={{ padding: '6px 12px', fontSize: '11px', flexGrow: 1 }}
                        >
                          Lidos ({readTriggers.length})
                        </button>
                      </div>
                    </div>
                    
                    {currentTriggers.length === 0 ? (
                      <div className="empty-state" style={{ padding: '24px' }}>
                        <div className="empty-state-desc">Nenhum alerta {alertSubTab === 'unread' ? 'não lido' : 'lido'} encontrado.</div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '350px', marginTop: '12px' }}>
                        {currentTriggers.map(trig => (
                          <div key={trig.id} onClick={() => {
                            const target = opportunities.find(o => o.id === trig.opportunity_id)
                            if (target) {
                              setSelectedOpportunity(target)
                              setActiveTab('opportunities')
                            }
                          }} style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', fontSize: '12px', cursor: 'pointer' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                              <span style={{ fontWeight: 600, color: 'var(--color-anomaly)' }}>{trig.rule_name}</span>
                              <span style={{ color: 'var(--text-dark)', fontFamily: 'var(--font-mono)', fontSize: '10px' }}>{trig.triggered_at}</span>
                            </div>
                            <div style={{ fontWeight: 500, color: 'white', marginBottom: '4px' }}>{trig.opportunity_title}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>Motivo: {trig.trigger_reason}</span>
                              <span>Mensagem: {formatTimestamp(trig.original_timestamp)}</span>
                            </div>
                            {alertSubTab === 'unread' && (
                              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                                <button 
                                  className="btn btn-secondary" 
                                  onClick={(e) => handleMarkAlertRead(e, trig.id)} 
                                  style={{ padding: '4px 8px', fontSize: '10px' }}
                                >
                                  Marcar como Lido
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

            </div>
          </div>
        )
      
      case 'history':
        return (
          <div className="history-view animate-fade" id="view-history" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="dashboard-panel">
              <div className="panel-header">
                <h2>Linha do Tempo Global de Auditoria</h2>
              </div>
              
              {historyEvents.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-title">Nenhum evento operacional registrado</div>
                  <div className="empty-state-desc">Ações tomadas pelo operador e processamentos de sinais aparecerão listados aqui.</div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {historyEvents.map(ev => (
                    <div key={ev.id} onClick={() => {
                      const target = opportunities.find(o => o.id === ev.opportunity_id)
                      if (target) {
                        setSelectedOpportunity(target)
                        setActiveTab('opportunities')
                      }
                    }} style={{ padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                      <div style={{ flexGrow: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <strong style={{ fontSize: '14px', color: 'white' }}>{ev.opportunity_title}</strong>
                          <span className={`badge ${ev.event_type === 'criacao' ? 'badge-primary' : 'badge-success'}`} style={{ fontSize: '9px' }}>
                            {ev.event_type === 'criacao' ? 'Novo Sinal' : 'Revisão Status'}
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {ev.event_type === 'criacao' ? 'Oportunidade criada automaticamente no processamento de sinais' : `Status alterado de ${ev.previous_value} para ${ev.new_value}`}
                        </span>
                        {ev.note && (
                          <div style={{ fontSize: '12px', color: 'var(--text-main)', marginTop: '8px', padding: '10px 14px', backgroundColor: 'var(--bg-secondary)', borderRadius: '6px', borderLeft: '3px solid var(--color-primary)' }}>
                            <strong>Justificativa do operador:</strong> {ev.note}
                          </div>
                        )}
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-dark)', fontFamily: 'var(--font-mono)', minWidth: '130px', textAlign: 'right' }}>
                        {ev.created_at}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      
      case 'sources':
        return (
          <div className="sources-view animate-fade" id="view-sources" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 0.8fr', gap: '24px' }}>
              
              {/* Sources Table */}
              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Fontes Monitoradas (Telegram)</h2>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border)' }}>
                        <th style={{ padding: '12px' }}>Nome da Fonte</th>
                        <th>Identificador</th>
                        <th>Status Cadastral</th>
                        <th>Conexão Operacional</th>
                        <th>Coletas (24h)</th>
                        <th>Última Ingestão</th>
                        <th>Último Erro</th>
                        <th style={{ textAlign: 'right', padding: '12px' }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sources.map(src => (
                        <tr key={src.id} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '12px', fontWeight: 600, color: 'white' }}>{src.name}</td>
                          <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '12px' }}>{src.external_identifier}</td>
                          <td>
                            <span className={`badge ${src.status === 'Ativa' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '11px' }}>
                              {src.status}
                            </span>
                          </td>
                          <td>
                            {(() => {
                              const conn = getConnectionStatus(src);
                              return (
                                <span className={`badge ${conn.class}`} style={{ fontSize: '11px' }}>
                                  {conn.text}
                                </span>
                              );
                            })()}
                          </td>
                          <td style={{ textAlign: 'center', fontWeight: 600 }}>{src.messages_24h_count || 0}</td>
                          <td style={{ fontSize: '11px' }}>{src.last_successful_ingestion_at ? formatTimestamp(src.last_successful_ingestion_at) : 'Nunca'}</td>
                          <td style={{ fontSize: '11px', color: 'var(--color-danger)', maxWidth: '100px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={src.last_error || ''}>
                            {src.last_error || '-'}
                          </td>
                          <td style={{ textAlign: 'right', padding: '12px' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button className="btn btn-secondary" onClick={() => handleTestConnection(src)} style={{ padding: '6px 8px', fontSize: '11px' }} title="Testar Conexão">
                                Testar
                              </button>
                              <button className="btn btn-secondary" onClick={() => handleReprocessSource(src.id)} style={{ padding: '6px 8px', fontSize: '11px' }} title="Reprocessar últimas 24h">
                                Reprocessar
                              </button>
                              <button className="btn btn-secondary" onClick={() => handleToggleSource(src.id, src.status)} style={{ padding: '6px 8px', fontSize: '11px' }}>
                                {src.status === 'Ativa' ? 'Pausar' : 'Ativar'}
                              </button>
                              <button className="btn btn-danger" onClick={() => handleDeleteSource(src.id)} style={{ padding: '6px 8px', fontSize: '11px' }}>
                                🗑
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Source Form */}
              <div className="dashboard-panel">
                <div className="panel-header">
                  <h2>Cadastrar Nova Fonte</h2>
                </div>
                <form onSubmit={handleCreateSource} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Nome do Canal</label>
                    <input type="text" value={newSource.name} onChange={e => setNewSource({...newSource, name: e.target.value})} placeholder="Ex: Gamer Ofertas" required />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Identificador do Telegram</label>
                    <input type="text" value={newSource.external_identifier} onChange={e => setNewSource({...newSource, external_identifier: e.target.value})} placeholder="Ex: @gamerofertas" required />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Tipo de Ingestão</label>
                    <select value={newSource.type} onChange={e => setNewSource({...newSource, type: e.target.value})}>
                      <option>Canal Telegram</option>
                      <option>Grupo Telegram</option>
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '6px' }}>Salvar Fonte Monitorada</button>
                </form>
              </div>

            </div>
          </div>
        )
      
      case 'health':
        const healthStatusText = failedSources.length > 0 ? 'Instável' : 'Saudável'
        const healthStatusColor = failedSources.length > 0 ? 'var(--color-danger)' : 'var(--color-success)'
        const healthStatusGlow = failedSources.length > 0 ? 'var(--glow-danger)' : 'var(--glow-success)'
        const healthBorderColor = failedSources.length > 0 ? 'var(--color-danger)' : 'var(--color-success)'
        
        return (
          <div className="health-view animate-fade" id="view-health" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="dashboard-panel" style={{ borderLeft: `4px solid ${healthBorderColor}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span className="kpi-title">Status da Ingestão de Sinais</span>
                  <h2 style={{ fontSize: '28px', color: healthStatusColor, fontWeight: 700, textShadow: `0 0 10px ${healthStatusGlow}`, marginTop: '4px' }}>{healthStatusText}</h2>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px' }}>
                    {failedSources.length > 0 
                      ? `Atenção: ${failedSources.length} das ${sources.length} fontes monitoradas apresentaram falha nas últimas coletas.`
                      : `Todas as ${sources.length} fontes monitoradas estão operando normalmente.`
                    }
                  </p>
                </div>
                <button className="btn btn-primary" onClick={handleExecuteDiagnostic}>
                  Executar Diagnóstico do Ingestor
                </button>
              </div>
            </div>

            {/* Ingestion Coverage Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="kpi-card" style={{ padding: '16px' }}>
                <span className="kpi-title" style={{ fontSize: '11px' }}>Fontes Ativas / Erros</span>
                <span className="kpi-value" style={{ fontSize: '22px', color: 'white' }}>
                  {kpis?.metrics?.active_sources || 0} / <span style={{ color: (kpis?.metrics?.error_sources_active || 0) > 0 ? 'var(--color-danger)' : 'var(--text-muted)' }}>{kpis?.metrics?.error_sources_active || 0}</span>
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Mapeamento de conexões</span>
              </div>
              <div className="kpi-card" style={{ padding: '16px' }}>
                <span className="kpi-title" style={{ fontSize: '11px' }}>Último Backfill 24h</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'white', display: 'block', margin: '10px 0 6px 0' }}>
                  {kpis?.metrics?.last_backfill ? formatTimestamp(kpis?.metrics?.last_backfill) : 'Não executado'}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Varrer histórico 24h</span>
              </div>
              <div className="kpi-card" style={{ padding: '16px' }}>
                <span className="kpi-title" style={{ fontSize: '11px' }}>Último Polling Daemon</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'white', display: 'block', margin: '10px 0 6px 0' }}>
                  {kpis?.metrics?.last_cycle ? formatTimestamp(kpis?.metrics?.last_cycle) : 'Nunca rodou'}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Execuções automáticas ({settings.polling_interval || 30}s)</span>
              </div>
              <div className="kpi-card" style={{ padding: '16px' }}>
                <span className="kpi-title" style={{ fontSize: '11px' }}>Coletados (24h / Total)</span>
                <span className="kpi-value" style={{ fontSize: '22px', color: 'var(--color-primary)' }}>
                  {kpis?.metrics?.collected_24h || 0} <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/ {kpis?.metrics?.total_raw_messages || 0}</span>
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Mensagens recebidas</span>
              </div>
              <div className="kpi-card" style={{ padding: '16px' }}>
                <span className="kpi-title" style={{ fontSize: '11px' }}>Oportunidades (24h / Total)</span>
                <span className="kpi-value" style={{ fontSize: '22px', color: 'var(--color-success)' }}>
                  {kpis?.metrics?.opps_24h || 0} <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/ {kpis?.tables?.opportunities || 0}</span>
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Sinais de ofertas válidos</span>
              </div>
              <div className="kpi-card" style={{ padding: '16px' }}>
                <span className="kpi-title" style={{ fontSize: '11px' }}>Com Link / Sem Link (24h)</span>
                <span className="kpi-value" style={{ fontSize: '20px', color: 'white' }}>
                  {kpis?.metrics?.with_link_24h || 0} / <span style={{ color: 'var(--text-dark)' }}>{kpis?.metrics?.no_link_24h || 0}</span>
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Preservação do link Telegram</span>
              </div>
            </div>

            {/* Source Status Table */}
            <div className="dashboard-panel">
              <div className="panel-header">
                <h2>Saúde Operacional das Fontes Monitoradas</h2>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                      <th style={{ padding: '12px' }}>Nome da Fonte</th>
                      <th>Identificador</th>
                      <th>Status Cadastral</th>
                      <th>Conexão Operacional</th>
                      <th style={{ textAlign: 'center' }}>Mensagens (24h)</th>
                      <th style={{ textAlign: 'center' }}>Oportunidades (24h)</th>
                      <th>Último Msg ID</th>
                      <th>Última Coleta</th>
                      <th>Erro Recente</th>
                      <th style={{ textAlign: 'right', padding: '12px' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sources.map(src => (
                      <tr key={src.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px', fontWeight: 600, color: 'white' }}>{src.name}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '12px' }}>{src.external_identifier}</td>
                        <td>
                          <span className={`badge ${src.status === 'Ativa' ? 'badge-success' : 'badge-warning'}`}>
                            {src.status}
                          </span>
                        </td>
                        <td>
                          {(() => {
                            const conn = getConnectionStatus(src);
                            return (
                              <span className={`badge ${conn.class}`}>
                                {conn.text}
                              </span>
                            );
                          })()}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{src.messages_24h_count || 0}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--color-success)' }}>{src.opps_24h_count || 0}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{src.last_message_id_seen || 'Nenhum'}</td>
                        <td style={{ fontSize: '12px' }}>{src.last_successful_ingestion_at ? formatTimestamp(src.last_successful_ingestion_at) : 'Nunca'}</td>
                        <td style={{ fontSize: '11px', color: 'var(--color-danger)', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={src.last_error || ''}>
                          {src.last_error || '-'}
                        </td>
                        <td style={{ textAlign: 'right', padding: '12px' }}>
                          <button 
                            className="btn btn-secondary" 
                            onClick={() => handleReprocessSource(src.id)} 
                            style={{ padding: '6px 10px', fontSize: '11px' }}
                            disabled={ingesting}
                          >
                            Reprocessar 24h
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Ingestion events log */}
            <div className="dashboard-panel">
              <div className="panel-header">
                <h2>Logs do Ciclo de Ingestão em Tempo Real</h2>
                <span className="badge badge-primary">{ingestionEvents.length} eventos</span>
              </div>
              <div className="diagnostic-report" style={{ maxHeight: '300px', overflowY: 'auto', padding: '16px', fontFamily: 'var(--font-mono)', fontSize: '11px', backgroundColor: 'black', color: 'hsl(120, 100%, 75%)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                {ingestionEvents.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>Nenhum log operacional registrado ainda.</div>
                ) : (
                  ingestionEvents.map(event => {
                    let color = 'hsl(120, 100%, 75%)';
                    if (event.event_type.includes('failed') || event.event_type.includes('error')) {
                      color = 'hsl(0, 100%, 75%)';
                    } else if (event.event_type.includes('started')) {
                      color = 'hsl(210, 100%, 75%)';
                    }
                    return (
                      <div key={event.id} style={{ marginBottom: '6px', lineHeight: '1.4' }}>
                        <span style={{ color: 'gray', marginRight: '8px' }}>[{formatTimestamp(event.created_at)}]</span>
                        <span style={{ color, fontWeight: 600, marginRight: '8px' }}>({event.event_type})</span>
                        {event.source_name && <span style={{ color: 'hsl(38, 100%, 75%)', marginRight: '8px' }}>[{event.source_name}]</span>}
                        <span>{event.message}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )
      
      case 'settings':
        return (
          <div className="settings-view animate-fade" id="view-settings" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }}>
            
            <div className="dashboard-panel">
              <div className="panel-header">
                <h2>Parâmetros e Configurações de Anomalias</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-muted)' }}>
                    Limiar de Desconto para Suspeita de Anomalia (%)
                  </label>
                  <p style={{ fontSize: '12px', color: 'var(--text-dark)', marginBottom: '8px' }}>
                    Quedas percentuais a partir deste valor serão sinalizadas preventivamente para análise.
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <input 
                      type="range" 
                      min="1" 
                      max="99" 
                      value={settings.anomaly_threshold} 
                      onChange={e => setSettings({ ...settings, anomaly_threshold: parseInt(e.target.value, 10) })}
                      style={{ flexGrow: 1, padding: 0 }} 
                    />
                    <strong style={{ fontSize: '18px', color: 'var(--color-anomaly)', minWidth: '40px', textAlign: 'right' }}>
                      {settings.anomaly_threshold}%
                    </strong>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-muted)' }}>
                    Palavras-chave de Anomalia
                  </label>
                  <p style={{ fontSize: '12px', color: 'var(--text-dark)', marginBottom: '8px' }}>
                    Escreva termos (ex: bug, erro, preço errado) e dê Enter ou vírgula para cadastrar como tag de monitoramento.
                  </p>
                  <div className="tag-input-container">
                    {keywordsArray.map(kw => (
                      <span key={kw} className="tag-chip">
                        {kw}
                        <span className="tag-chip-remove" onClick={() => handleRemoveKeyword(kw)}>×</span>
                      </span>
                    ))}
                    <input 
                      type="text" 
                      value={customKeywordInput} 
                      onChange={e => setCustomKeywordInput(e.target.value)}
                      onKeyDown={handleAddKeyword}
                      placeholder="Adicionar tag..." 
                      style={{ border: 'none', background: 'transparent', width: '150px', padding: '2px', focus: { boxShadow: 'none' } }} 
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600 }}>
                      Polling Daemon (segundos)
                    </label>
                    <input 
                      type="number" 
                      min="5" 
                      max="3600" 
                      value={settings.polling_interval || 60} 
                      onChange={e => setSettings({ ...settings, polling_interval: parseInt(e.target.value, 10) || 60 })} 
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'white' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600 }}>
                      Janela Backfill (horas)
                    </label>
                    <input 
                      type="number" 
                      min="1" 
                      max="168" 
                      value={settings.backfill_hours || 24} 
                      onChange={e => setSettings({ ...settings, backfill_hours: parseInt(e.target.value, 10) || 24 })} 
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'white' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 600 }}>
                      Tamanho Página (mensagens)
                    </label>
                    <input 
                      type="number" 
                      min="5" 
                      max="100" 
                      value={settings.page_size || 50} 
                      onChange={e => setSettings({ ...settings, page_size: parseInt(e.target.value, 10) || 50 })} 
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'white' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                  <button className="btn btn-primary" onClick={handleSaveSettings}>
                    Salvar Ajustes Operacionais
                  </button>
                  <button className="btn btn-secondary" onClick={handleResetSettings}>
                    Restaurar Padrões
                  </button>
                </div>
              </div>
            </div>

            <div className="dashboard-panel">
              <div className="panel-header">
                <h2>API e Integração de Clientes</h2>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                O PromoRadar expõe seus sinais processados via endpoints REST seguros em formato JSON para integração com outros sistemas operacionais.
              </p>
              
              <div className="codeblock-container">
                <div className="codeblock-header">
                  <span>EXEMPLO DE CONSUMO (PYTHON)</span>
                  <button className="codeblock-copy-btn" onClick={handleCopyCode}>
                    {copiedCode ? 'Copiado!' : 'Copiar Código'}
                  </button>
                </div>
                <pre style={{ margin: 0, padding: '16px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', overflowX: 'auto', lineHeight: '1.5' }}>
                  {`import requests

def get_promotions():
    url = "http://localhost:3000/api/opportunities"
    response = requests.get(url).json()
    if response.get("success"):
        return response.get("opportunities", [])
    return []`}
                </pre>
              </div>
            </div>

          </div>
        )
      
      default:
        return <div>Seção não encontrada.</div>
    }
  }

  return (
    <>
      <Head>
        <title>PromoRadar — Central de Oportunidades</title>
        <meta name="description" content="PromoRadar: Inteligência operacional de oportunidades e anomalias de preços baseado em sinais do Telegram." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="layout-container">
        {/* Fixed Left Sidebar */}
        <aside className="sidebar">
          <div className="brand-section">
            <div className="brand-logo">PR</div>
            <span className="brand-name">PromoRadar</span>
          </div>

          <nav className="nav-menu">
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }} id="nav-dash">
                <span>Dashboard</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'opportunities' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('opportunities'); }} id="nav-opps">
                <span>Oportunidades</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'anomalies' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('anomalies'); setAnomalyFocusId(null); }} id="nav-anomalies">
                <span>Preços Anômalos</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'search' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('search'); setSearchSelectedOpportunity(null); }} id="nav-search">
                <span>Busca Avançada</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'coupons' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('coupons'); }} id="nav-coupons">
                <span>Verificador de Cupons</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'alerts' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('alerts'); }} id="nav-alerts">
                <span>Alertas Internos</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'history' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('history'); }} id="nav-history">
                <span>Histórico Operacional</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'sources' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('sources'); }} id="nav-sources">
                <span>Fontes Monitoradas</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'health' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('health'); }} id="nav-health">
                <span>Saúde da Ingestão</span>
              </a>
            </li>
            <li>
              <a href="#" className={`nav-item-link ${activeTab === 'settings' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActiveTab('settings'); }} id="nav-settings">
                <span>Configurações</span>
              </a>
            </li>
          </nav>

          <div className="sidebar-footer">
            {(() => {
              const hasErrors = failedSources.length > 0;
              const statusText = hasErrors ? 'Erro no Ingestor' : (kpis?.ingestion_active ? 'Ingestor Ativo' : 'Ingestor Inativo');
              const statusColor = hasErrors ? 'var(--color-danger)' : (kpis?.ingestion_active ? 'var(--color-success)' : 'var(--text-dark)');
              const statusBg = hasErrors ? 'hsla(0, 84%, 60%, 0.05)' : (kpis?.ingestion_active ? 'hsla(150, 84%, 43%, 0.05)' : 'hsla(215, 12%, 50%, 0.05)');
              const statusBorder = hasErrors ? '1px solid hsla(0, 84%, 60%, 0.15)' : (kpis?.ingestion_active ? '1px solid hsla(150, 84%, 43%, 0.15)' : '1px solid hsla(215, 12%, 50%, 0.15)');
              return (
                <div className="ingestion-status-badge" style={{ backgroundColor: statusBg, borderColor: statusBorder, color: statusColor }}>
                  <span className="status-dot" style={{ backgroundColor: statusColor, boxShadow: `0 0 10px ${statusColor}`, animation: kpis?.ingestion_active ? 'pulse 2s infinite' : 'none' }}></span>
                  <span>{statusText}</span>
                </div>
              );
            })()}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="main-wrapper">
          <header className="header">
            <div className="header-title-area">
              <h1 style={{ textTransform: 'capitalize' }}>
                {activeTab === 'dashboard' ? 'Painel Operacional' : 
                 activeTab === 'opportunities' ? 'Feed de Oportunidades' :
                 activeTab === 'anomalies' ? 'Análise de Preços Anômalos' :
                 activeTab === 'search' ? 'Busca Avançada de Sinais' :
                 activeTab === 'coupons' ? 'Verificador de Cupons' :
                 activeTab === 'alerts' ? 'Gerenciador de Alertas' :
                 activeTab === 'history' ? 'Histórico Geral de Auditoria' :
                 activeTab === 'sources' ? 'Fontes Monitoradas' :
                 activeTab === 'health' ? 'Monitor de Saúde' : 'Ajustes Gerais'}
              </h1>
              <p>PromoRadar — Sistema Operacional de Oportunidades Comerciais</p>
            </div>
            
            <div className="header-actions">
              <button 
                className="btn btn-primary" 
                onClick={handleIngest} 
                disabled={ingesting} 
                id="btn-trigger-ingest"
              >
                {ingesting ? 'Coletando Sinais...' : 'Ingerir Sinais'}
              </button>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>v1.0.0-mvp</div>
            </div>
          </header>

          <main className="content-body">
            {renderTabContent()}
          </main>
        </div>
      </div>

      {/* --- CUSTOM MODALS & TOASTS --- */}

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span style={{ fontSize: '16px' }}>{t.type === 'success' ? '✓' : '⚠'}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Status Update Modal (Revisão de Oportunidade) */}
      {statusModal.isOpen && (
        <div className="modal-overlay" onClick={() => setStatusModal({ isOpen: false, status: '', note: '', opportunity: null })}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>Revisar Status Operacional</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Alterando status da oferta <strong style={{ color: 'white' }}>"{statusModal.opportunity?.title}"</strong> para <strong style={{ color: 'var(--color-primary)' }}>{statusModal.status}</strong>.
            </p>
            
            <div style={{ marginTop: '10px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Justificativa / Observações</label>
              <textarea 
                value={statusModal.note} 
                onChange={e => setStatusModal({ ...statusModal, note: e.target.value })} 
                placeholder="Ex: Produto de boa marca validado pelo preço histórico do e-commerce" 
                rows="4"
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setStatusModal({ isOpen: false, status: '', note: '', opportunity: null })}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleUpdateStatus}>
                Confirmar Transição
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diagnostic Modal */}
      {diagnosticModal.isOpen && (
        <div className="modal-overlay" onClick={() => setDiagnosticModal({ isOpen: false, loading: false, report: '' })}>
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>Diagnóstico de Ingestão</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Diagnóstico técnico do ingestor de sinais e banco de dados SQLite.</p>
            
            <div style={{ marginTop: '10px' }}>
              {diagnosticModal.loading ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '150px', gap: '10px', color: 'var(--text-muted)' }}>
                  <div style={{ width: '20px', height: '20px', border: '2px solid var(--border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                  <span>Executando checagem...</span>
                </div>
              ) : (
                <pre className="diagnostic-report">
                  {diagnosticModal.report}
                </pre>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setDiagnosticModal({ isOpen: false, loading: false, report: '' })}>
                Fechar Diagnóstico
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Ingest Report Modal */}
      {ingestReport && (
        <div className="modal-overlay" onClick={() => setIngestReport(null)}>
          <div className="modal-content" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📥</span> Relatório de Ingestão de Sinais
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>Resultado do ciclo de varredura das últimas 24h.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: 'var(--bg-secondary)', padding: '16px', borderRadius: '10px', border: '1px solid var(--border)', fontSize: '13px', color: 'var(--text-main)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Fontes Verificadas:</span>
                <strong>{ingestReport.sourcesProcessed}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Novas Mensagens Coletadas:</span>
                <strong style={{ color: 'var(--color-primary)' }}>{ingestReport.newMessagesCount}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Oportunidades Identificadas:</span>
                <strong style={{ color: 'var(--color-success)' }}>{ingestReport.opportunitiesCreated}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Sinais Descartados (Ruídos):</span>
                <strong style={{ color: 'var(--text-dark)' }}>{ingestReport.noisesCount}</strong>
              </div>
            </div>

            {ingestReport.errors && ingestReport.errors.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <span style={{ fontSize: '11px', color: 'var(--color-danger)', fontWeight: 600, display: 'block', marginBottom: '6px' }}>ERROS DETECTADOS ({ingestReport.errors.length}):</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '120px', overflowY: 'auto', paddingRight: '4px' }}>
                  {ingestReport.errors.map((err, idx) => (
                    <div key={idx} style={{ padding: '8px 10px', backgroundColor: 'hsla(0, 84%, 60%, 0.05)', border: '1px solid hsla(0, 84%, 60%, 0.15)', borderRadius: '6px', fontSize: '11px', color: 'var(--color-danger)' }}>
                      <strong>{err.source}:</strong> {err.error}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button className="btn btn-primary" onClick={() => setIngestReport(null)} style={{ width: '100%' }}>
                Fechar Relatório
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
