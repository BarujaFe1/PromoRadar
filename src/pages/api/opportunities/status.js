// src/pages/api/opportunities/status.js
import { get, run } from '../../../lib/db'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }

  try {
    const { opportunityId, status, note } = req.body

    if (!opportunityId || !status) {
      return res.status(400).json({ success: false, error: 'Opportunity ID and status are required' })
    }

    // 1. Fetch current status of the opportunity
    const opportunity = await get("SELECT status FROM opportunities WHERE id = ?", [opportunityId])
    if (!opportunity) {
      return res.status(404).json({ success: false, error: 'Opportunity not found' })
    }

    const previousStatus = opportunity.status

    // 2. Update the status in opportunities table
    await run(
      "UPDATE opportunities SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [status, opportunityId]
    )

    // 3. Log the status change event in opportunity_events table
    await run(
      `INSERT INTO opportunity_events (opportunity_id, event_type, previous_value, new_value, note) 
       VALUES (?, 'status_change', ?, ?, ?)`,
      [opportunityId, previousStatus, status, note || 'Alterado manualmente pelo operador']
    )

    res.status(200).json({
      success: true,
      message: 'Opportunity status updated and event logged successfully',
      change: {
        previous: previousStatus,
        next: status
      }
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
