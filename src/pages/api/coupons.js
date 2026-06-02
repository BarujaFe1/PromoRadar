// src/pages/api/coupons.js
import { query, run } from '../../lib/db'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const coupons = await query("SELECT * FROM coupons ORDER BY store ASC, code ASC")
      res.status(200).json({ success: true, coupons })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'POST') {
    try {
      const { code, store, discount_value, discount_type, min_purchase, description } = req.body

      if (!code || !store || discount_value === undefined || !discount_type) {
        return res.status(400).json({ success: false, error: 'Código, loja, valor e tipo de desconto são obrigatórios' })
      }

      const cleanCode = code.toString().trim().toUpperCase()
      const valNum = parseFloat(discount_value)
      const minNum = parseFloat(min_purchase || 0)

      if (isNaN(valNum) || valNum <= 0) {
        return res.status(400).json({ success: false, error: 'O valor do desconto deve ser um número maior que zero' })
      }

      await run(
        `INSERT INTO coupons (code, store, discount_value, discount_type, min_purchase, description) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [cleanCode, store, valNum, discount_type, minNum, description || '']
      )

      res.status(201).json({ success: true, message: 'Cupom cadastrado com sucesso' })
    } catch (error) {
      if (error.message.includes('UNIQUE')) {
        res.status(400).json({ success: false, error: 'Um cupom com este código já existe' })
      } else {
        res.status(500).json({ success: false, error: error.message })
      }
    }
  } else if (req.method === 'PUT') {
    try {
      const { id, status } = req.body
      if (!id || !status) {
        return res.status(400).json({ success: false, error: 'ID e status são obrigatórios' })
      }
      await run("UPDATE coupons SET status = ? WHERE id = ?", [status, id])
      res.status(200).json({ success: true, message: 'Status do cupom atualizado com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else if (req.method === 'DELETE') {
    try {
      const { id } = req.query
      if (!id) {
        return res.status(400).json({ success: false, error: 'ID é obrigatório' })
      }
      await run("DELETE FROM coupons WHERE id = ?", [id])
      res.status(200).json({ success: true, message: 'Cupom excluído com sucesso' })
    } catch (error) {
      res.status(500).json({ success: false, error: error.message })
    }
  } else {
    res.status(405).json({ success: false, error: 'Method Not Allowed' })
  }
}
