import type { Product } from './inventory'

// Only the static GitHub Pages demo uses browser storage.
export const demo = window.location.hostname.endsWith('.github.io')

async function request(path: string, method = 'GET', body?: object) {
  const response = await fetch('/api/products' + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  })
  if (response.status === 204) return
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('StockFlow API unavailable. Start the server and try again.')
  }
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'Could not complete the database request.')
  return result
}

export const api = {
  list: (): Promise<Product[]> => request(''),
  add: (product: Product): Promise<Product> => request('', 'POST', product),
  edit: (current: Product, product: Product): Promise<Product> =>
    request('/' + current.id, 'PUT', { ...product, version: current.version }),
  remove: (current: Product): Promise<void> =>
    request('/' + current.id, 'DELETE', { version: current.version })
}
