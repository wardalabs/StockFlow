import test from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { fixture } from './fixture.js'

test('create, reload, edit and delete through the React dashboard', async t => {
  const { url, sql } = await fixture(t)
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const button = name => page.getByRole('button', { name, exact: true })
  await page.goto(url)
  await button('Add product').click()
  for (const [name, value] of Object.entries({
    name: 'Test lamp', sku: 'L1', category: 'Office', price: '12.50', quantity: '3'
  })) await page.locator('input[name=' + name + ']').fill(value)
  await button('Save product').click()
  await page.locator('.product').waitFor()
  await page.reload()
  await button('Edit Test lamp').click()
  await page.locator('input[name=quantity]').fill('0')
  await button('Save product').click()
  await page.locator('.product[data-stock="Out of stock"]').waitFor()
  const result = await sql.query('SELECT quantity FROM stockflow_products WHERE sku=$1', ['L1'])
  assert.equal(result.rows[0].quantity, 0)
  page.once('dialog', dialog => dialog.accept())
  await button('Delete Test lamp').click()
  await page.locator('.empty').waitFor()
  assert.equal((await sql.query('SELECT * FROM stockflow_products')).rowCount, 0)
})
