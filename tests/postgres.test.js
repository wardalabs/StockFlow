import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './fixture.js'

test('HTTP CRUD persists in PostgreSQL and protects against stale edits', async t => {
  const { url, sql } = await fixture(t)
  const product = { sku: 'abc', name: "O'Brien lamp", category: 'Desk', price: 15.99, quantity: 4 }
  async function request(method, path, body, expected) {
    const res = await fetch(url + '/api/products' + path, {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    })
    assert.equal(res.status, expected)
    if (expected !== 204) return res.json()
  }

  const created = await request('POST', '', product, 201)
  assert.equal(created.sku, 'ABC')
  assert.equal(created.version, 1)
  const path = '/' + created.id
  assert.deepEqual(await request('GET', path, undefined, 200), created)
  assert.deepEqual(await request('GET', '', undefined, 200), [created])
  await request('POST', '', { ...product, sku: ' ABC ' }, 409)
  await request('POST', '', { ...product, quantity: -3 }, 400)
  await request('GET', '/abc', undefined, 400)
  const updated = await request('PUT', path, { ...created, sku: 'NEW', quantity: 0 }, 200)
  assert.equal(updated.version, 2)
  assert.equal(updated.id, created.id)
  const stored = await sql.query('SELECT sku, name, price, quantity FROM stockflow_products WHERE id=$1', [created.id])
  assert.deepEqual(stored.rows[0], { sku: 'NEW', name: product.name, price: '15.99', quantity: 0 })
  await request('PUT', path, created, 409)
  await request('DELETE', path, {version: 1}, 409)
  await request('DELETE', path, {version: 2}, 204)
  await request('GET', path, undefined, 404)
  assert.equal((await sql.query('SELECT * FROM stockflow_products')).rowCount, 0)
  const foreign = await fetch(url + '/api/products', { headers: { Origin: 'https://example.com' } })
  assert.equal(foreign.status, 403)
})
