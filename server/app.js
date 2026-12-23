import express from 'express'
import { parseProduct } from './products.js'

// Keep exact decimals in PostgreSQL. The dashboard expects a JavaScript number.
const columns = 'id, sku, name, category, price::float8 AS price, quantity, version'

export function createApp(db) {
  const app = express()
  app.disable('x-powered-by')
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    // This single-user app is only served locally.
    if (!['localhost', '127.0.0.1'].includes(req.hostname) ||
        (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)) {
      return res.status(403).json({ error: 'Use the local StockFlow address.' })
    }
    next()
  })
  app.use(express.json({ limit: '8kb' }))

  app.get('/api/products', async (req, res) => {
    const result = await db.query('SELECT ' + columns + ' FROM stockflow_products ORDER BY id DESC')
    res.json(result.rows)
  })

  app.param('id', (req, res, next, id) => {
    if (!/^[1-9]\d{0,9}$/.test(id) || Number(id) > 2147483647) {
      return res.status(400).json({ error: 'Invalid product ID.' })
    }
    next()
  })

  app.get('/api/products/:id', async (req, res) => {
    const result = await db.query('SELECT ' + columns + ' FROM stockflow_products WHERE id = $1', [req.params.id])
    if (!result.rowCount) return res.status(404).json({ error: 'Product not found.' })
    res.json(result.rows[0])
  })

  function validate(req, res, next) {
    req.product = parseProduct(req.body)
    if (!req.product) return res.status(400).json({ error: 'Check the product fields, price and whole-unit quantity.' })
    next()
  }

  app.post('/api/products', validate, async (req, res) => {
    const { sku, name, category, price, quantity } = req.product
    const result = await db.query(
      'INSERT INTO stockflow_products (sku, name, category, price, quantity) VALUES ($1,$2,$3,$4,$5) RETURNING ' + columns,
      [sku, name, category, price, quantity]
    )
    res.status(201).json(result.rows[0])
  })

  // A stale tab should never overwrite a newer edit or delete a changed product.
  function checkVersion(req, res, next) {
    const version = req.body?.version
    if (!Number.isInteger(version) || version < 1 || version > 2147483647) {
      return res.status(400).json({ error: 'A valid product version is required.' })
    }
    next()
  }

  async function explainConflict(id, res) {
    const result = await db.query('SELECT id FROM stockflow_products WHERE id = $1', [id])
    if (!result.rowCount) return res.status(404).json({ error: 'Product no longer exists. Reload the list.' })
    res.status(409).json({ error: 'This product changed. Reload the list before trying again.' })
  }

  app.put('/api/products/:id', checkVersion, validate, async (req, res) => {
    const { sku, name, category, price, quantity } = req.product
    const result = await db.query(
      'UPDATE stockflow_products SET sku=$1, name=$2, category=$3, price=$4, quantity=$5, version=version+1 ' +
      'WHERE id=$6 AND version=$7 RETURNING ' + columns,
      [sku, name, category, price, quantity, req.params.id, req.body.version]
    )
    if (!result.rowCount) return explainConflict(req.params.id, res)
    res.json(result.rows[0])
  })

  app.delete('/api/products/:id', checkVersion, async (req, res) => {
    const result = await db.query('DELETE FROM stockflow_products WHERE id=$1 AND version=$2',
      [req.params.id, req.body.version])
    if (!result.rowCount) return explainConflict(req.params.id, res)
    res.status(204).end()
  })

  app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown endpoint.' }))
  app.use(express.static('dist'))
  app.use((error, req, res, next) => {
    if (error.code === '23505') return res.status(409).json({ error: 'This SKU already exists.' })
    if (error.status === 400 || error.status === 413) {
      return res.status(error.status).json({ error: 'Invalid or oversized JSON.' })
    }
    console.error('Database operation failed:', error.code)
    res.status(503).json({ error: 'Database unavailable. Check PostgreSQL and reload the list.' })
  })
  return app
}
