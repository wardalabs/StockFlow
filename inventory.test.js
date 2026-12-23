import test from 'node:test'
import assert from 'node:assert/strict'
import { status, sample, visibleProducts, csv } from './src/inventory.ts'

test('stock thresholds', () => {
  assert.deepEqual([0,1,5,6].map(status), ['Out of stock','Low stock','Low stock','In stock'])
})
test('search SKU and combine filters', () => {
  assert.deepEqual(visibleProducts(sample, ' sf-102 ', 'Workspace', 'Low stock', 'Name'), [sample[1]])
  assert.equal(visibleProducts(sample, 'lamp', 'Audio', '', 'Price').length, 0)
})
test('sort without changing original inventory', () => {
  assert.equal(visibleProducts(sample, '', '', '', 'Quantity')[0].quantity, 0)
  assert.equal(sample[0].quantity, 24)
})
test('CSV escapes quotes and protects formula-like names', () => {
  assert.ok(csv([{...sample[0],name:'=a,"b"'}]).includes(`"'=a,""b"""`))
})
