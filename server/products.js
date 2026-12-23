// Validate the JSON on the server even when the browser has already checked the form.
export function parseProduct(body) {
  if (!body || typeof body !== 'object') return null
  const { price, quantity } = body
  const clean = value => typeof value === 'string' ? value.trim() : ''
  const sku = clean(body.sku).toUpperCase()
  const name = clean(body.name)
  const category = clean(body.category)
  if (!sku || sku.length > 25 || !name || name.length > 70 || !category || category.length > 40) return null
  if (/[\x00-\x1f]/.test(sku + name + category)) return null
  if (!Number.isFinite(price) || price < 0 || price > 9999999 || Number(price.toFixed(2)) !== price) return null
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 999999) return null
  return { sku, name, category, price, quantity }
}
