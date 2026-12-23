export interface Product {
  id?: number
  version?: number
  sku: string
  name: string
  category: string
  price: number
  quantity: number
}

export const sample: Product[] = [
  { sku: 'SF-101', name: 'Studio Headphones', category: 'Audio', price: 119, quantity: 24 },
  { sku: 'SF-102', name: 'Arc Desk Lamp', category: 'Workspace', price: 45, quantity: 3 },
  { sku: 'SF-103', name: 'Mechanical Keyboard', category: 'Accessories', price: 89, quantity: 12 },
  { sku: 'SF-104', name: 'Portable Speaker', category: 'Audio', price: 65, quantity: 0 },
  { sku: 'SF-105', name: 'Laptop Stand', category: 'Workspace', price: 38, quantity: 5 },
  { sku: 'SF-106', name: 'Wireless Mouse', category: 'Accessories', price: 32, quantity: 36 }
]

export function status(qty: number) {
  if (qty === 0) return 'Out of stock'
  return qty <= 5 ? 'Low stock' : 'In stock'
}

export function visibleProducts(items: Product[], query: string, category: string, stock: string, sort: string) {
  const term = query.trim().toLowerCase()
  const results = items.filter(p =>
    (p.name + ' ' + p.sku).toLowerCase().includes(term) &&
    (!category || p.category === category) &&
    (!stock || status(p.quantity) === stock)
  )
  if (sort === 'Quantity') results.sort((a,b) => a.quantity - b.quantity)
  if (sort === 'Price') results.sort((a,b) => a.price - b.price)
  if (sort === 'Name') results.sort((a,b) => a.name.localeCompare(b.name))
  return results
}

function csvCell(value: string) {
  const safe = /^[=+@-]/.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function csv(items: Product[]) {
  const rows = items.map(p => [
    csvCell(p.sku), csvCell(p.name), csvCell(p.category), p.price.toFixed(2), p.quantity
  ].join(','))
  return ['SKU,Product,Category,Price (CAD),Quantity', ...rows].join('\r\n')
}
