import assert from 'node:assert/strict'
import test from 'node:test'
import { parseProduct } from '../server/products.js'

const product = { sku: ' s-1 ', name: ' Lamp ', category: 'Desk', price: 19.95, quantity: 0 }

test('accepts cents and zero stock, trims fields and normalizes SKU', () => {
  assert.deepEqual(parseProduct(product), { ...product, name: 'Lamp', sku: 'S-1' })
})
test('rejects invalid inventory fields', () => {
  for (const invalid of [
    { sku: ' ' }, { name: null }, { category: 'x'.repeat(41) }, { name: 'a\0b' },
    { price: 1.005 }, { price: -1 }, { price: '5' }, { price: Infinity },
    { quantity: 1.5 }, { quantity: -1 }, { quantity: 1000000 }
  ]) assert.equal(parseProduct({ ...product, ...invalid }), null)
})
