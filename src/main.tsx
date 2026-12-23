import { useState, useRef, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { Layers, Moon, Sun, Download, Plus, Pencil, Trash2, Search, Package, Boxes, TriangleAlert, Wallet, X } from 'lucide-react'
import { sample, status, visibleProducts, csv, type Product } from './inventory'
import './style.css'

const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })
const badges = {
  'Low stock': 'bg-amber-100 text-amber-800',
  'Out of stock': 'bg-rose-100 text-rose-800',
  'In stock': 'bg-emerald-100 text-emerald-800'
}

function exportRows(rows: Product[]) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv(rows)], {type: 'text/csv;charset=utf-8'}))
  link.download = 'inventory.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function App() {
  const [items, setItems] = useState<Product[]>(() => JSON.parse(localStorage.getItem('stockflow') ?? 'null') ?? sample)
  const [dark, setDark] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [stock, setStock] = useState('')
  const [sort, setSort] = useState('Default')
  const [editing, setEditing] = useState<Product>()
  const dialog = useRef<HTMLDialogElement>(null)
  const categories = [...new Set(items.map(p => p.category))].sort()
  const rows = visibleProducts(items, query, category, stock, sort)
  const cards = [
    { title: 'Products', value: items.length, icon: Package, color: 'bg-indigo-100 text-indigo-700' },
    { title: 'Total units', value: items.reduce((n,p) => n + p.quantity, 0), icon: Boxes, color: 'bg-sky-100 text-sky-700' },
    { title: 'Stock value (CAD)', value: money.format(items.reduce((n,p) => n + p.price * p.quantity, 0)), icon: Wallet, color: 'bg-emerald-100 text-emerald-700' },
    { title: 'Low or out of stock', value: items.filter(p => p.quantity <= 5).length, icon: TriangleAlert, color: 'bg-amber-100 text-amber-700' }
  ]

  function update(next: Product[]) {
    localStorage.setItem('stockflow', JSON.stringify(next))
    setItems(next)
    setQuery('')
    setCategory('')
    setStock('')
  }

  function openEditor(product?: Product) {
    setEditing(product)
    dialog.current!.showModal()
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key)).trim()
    const product = {
      name: field('name'), sku: field('sku').toUpperCase(), category: field('category'),
      price: Number(field('price')), quantity: Number(field('quantity'))
    }
    if (!product.name || !product.sku || !product.category) return alert('Please complete all fields.')
    if (items.some(p => p !== editing && p.sku === product.sku)) return alert('This SKU already exists.')
    update(editing ? items.map(p => p === editing ? product : p) : [product, ...items])
    dialog.current!.close()
  }

  return <div className={dark ? 'dark' : ''}>
    <div className="min-h-screen bg-slate-50 text-sm text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4">
          <span className="rounded-lg bg-indigo-500 p-2"><Layers/></span>
          <strong className="text-xl tracking-tight">StockFlow</strong>
          <button className="ml-auto hover:bg-slate-800" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun/> : <Moon/>}</button>
          <span className="rounded-full bg-indigo-200 p-2 text-xs font-bold text-indigo-950">WM</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-5 py-9">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="mr-auto text-3xl font-bold tracking-tight">Inventory</h1>
          <button className="outline-btn" onClick={() => exportRows(rows)}><Download/> Export CSV</button>
          <button className="primary" onClick={() => openEditor()}><Plus/> Add product</button>
        </div>
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {cards.map(card => <div className="panel p-4" key={card.title}>
            <div className="muted flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className={'rounded-lg p-2 ' + card.color}><card.icon/></span>{card.title}
            </div>
            <div className="mt-3 text-xl font-bold tracking-tight break-all md:text-2xl">{card.value}</div>
          </div>)}
        </section>
        <section className="panel overflow-hidden">
          <div className="flex flex-wrap gap-3 p-5">
            <div className="relative min-w-44 flex-1">
              <Search className="muted absolute top-3 left-3"/>
              <input className="w-full pl-10" aria-label="Search products" placeholder="Search name or SKU" value={query} onChange={e => setQuery(e.target.value)}/>
            </div>
            <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All categories</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
            <select aria-label="Stock status" value={stock} onChange={e => setStock(e.target.value)}>
              <option value="">All statuses</option>
              {Object.keys(badges).map(s => <option key={s}>{s}</option>)}
            </select>
            <select aria-label="Sort by" value={sort} onChange={e => setSort(e.target.value)}>
              {['Default','Name','Quantity','Price'].map(s => <option key={s} value={s}>Sort by · {s}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="muted bg-slate-50 text-xs dark:bg-slate-800"><tr>
                {['Product','Category','Unit price','Quantity','Status','Actions'].map(h => <th key={h}>{h}</th>)}
              </tr></thead>
              <tbody>{rows.map(p => <tr key={p.sku} className="border-b border-slate-100 dark:border-slate-800">
                <td><strong className="font-semibold">{p.name}</strong><div className="muted mt-1 text-xs">{p.sku}</div></td>
                <td className="muted">{p.category}</td><td>{money.format(p.price)}</td><td>{p.quantity}</td>
                <td><span className={'rounded-full px-3 py-1 text-xs font-medium ' + badges[status(p.quantity)]}>{status(p.quantity)}</span></td>
                <td className="muted">
                  <button aria-label={'Edit ' + p.name} onClick={() => openEditor(p)}><Pencil/></button>
                  <button aria-label={'Delete ' + p.name} className="hover:text-rose-500" onClick={() => {
                    if (confirm('Delete ' + p.name + '?')) update(items.filter(item => item !== p))
                  }}><Trash2/></button>
                </td>
              </tr>)}</tbody>
            </table>
          </div>
          {!rows.length && <p className="p-8 text-center">No products found.</p>}
          <p className="muted p-5 text-xs">Showing {rows.length} of {items.length} products · Saved in this browser</p>
        </section>
      </main>
      <dialog ref={dialog} onClose={() => { dialog.current?.querySelector('form')?.reset(); setEditing(undefined) }}
        className="panel m-auto w-[92%] max-w-md p-6 text-inherit backdrop:bg-slate-950/50 dark:scheme-dark">
        <form key={editing?.sku ?? ''} onSubmit={save} className="grid gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">{editing ? 'Edit' : 'Add'} product</h2>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}><X/></button>
          </div>
          <label>Product name<input name="name" required maxLength={70} defaultValue={editing?.name}/></label>
          <label>SKU<input name="sku" required maxLength={25} defaultValue={editing?.sku}/></label>
          <label>Category<input name="category" required maxLength={40} list="categories" placeholder="Choose or type a new category" defaultValue={editing?.category}/></label>
          <datalist id="categories">{categories.map(c => <option key={c} value={c}/>)}</datalist>
          <label>Unit price (CAD)<input type="number" name="price" min="0" max="9999999" step="0.01" required defaultValue={editing?.price}/></label>
          <label>Quantity<input type="number" name="quantity" min="0" max="999999" required defaultValue={editing?.quantity}/></label>
          <button className="primary">Save product</button>
        </form>
      </dialog>
    </div>
  </div>
}

createRoot(document.getElementById('root')!).render(<App/>)
