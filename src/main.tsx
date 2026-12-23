import { useState, useRef, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Layers, Moon, Sun, Download, Plus, Pencil, Trash2, Search, Package,
  Boxes, TriangleAlert, Wallet, X, List, LayoutGrid, Menu, Database,
  ArrowUpDown, Headphones, LampDesk, Keyboard, Speaker, Laptop, Mouse
} from 'lucide-react'
import { sample, status, visibleProducts, csv, type Product } from './inventory'
import './style.css'

const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })
const filters = ['All', 'In stock', 'Low stock', 'Out of stock']

function productIcon(name: string) {
  if (/headphone/i.test(name)) return Headphones
  if (/lamp/i.test(name)) return LampDesk
  if (/keyboard/i.test(name)) return Keyboard
  if (/speaker/i.test(name)) return Speaker
  if (/laptop/i.test(name)) return Laptop
  if (/mouse/i.test(name)) return Mouse
  return Package
}

function exportRows(rows: Product[]) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv(rows)], {type: 'text/csv;charset=utf-8'}))
  link.download = 'inventory.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function App() {
  const [items, setItems] = useState<Product[]>(() =>
    JSON.parse(localStorage.getItem('stockflow') ?? 'null') ?? sample
  )
  const [dark, setDark] = useState(() => localStorage.getItem('stockflow-theme') === 'dark')
  const [grid, setGrid] = useState(false)
  const [menu, setMenu] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [stock, setStock] = useState('All')
  const [sort, setSort] = useState('Default')
  const [editing, setEditing] = useState<Product>()
  const dialog = useRef<HTMLDialogElement>(null)

  const categories = [...new Set(items.map(p => p.category))].sort()
  const low = items.filter(p => status(p.quantity) === 'Low stock').length
  const empty = items.filter(p => p.quantity === 0).length
  const restock = stock === 'Needs restock'
  const source = restock ? items.filter(p => status(p.quantity) !== 'In stock') : items
  const rows = visibleProducts(source, query, category, restock || stock === 'All' ? '' : stock, sort)
  const units = items.reduce((n, p) => n + p.quantity, 0)
  const value = items.reduce((n, p) => n + p.price * p.quantity, 0)
  const cards = [
    { title: 'Total products', value: items.length, icon: Package, note: categories.length + (categories.length === 1 ? " category" : " categories") },
    { title: 'Total units', value: units, icon: Boxes, note: 'Units on hand' },
    { title: 'Inventory value', value: money.format(value), icon: Wallet, note: 'Canadian dollars' },
    { title: 'Needs restock', value: low + empty, icon: TriangleAlert, note: low + ' low · ' + empty + ' out of stock' }
  ]

  function theme(isDark: boolean) {
    setDark(isDark)
    localStorage.setItem('stockflow-theme', isDark ? 'dark' : 'light')
  }

  function browse(group = '', filter = 'All') {
    setCategory(group)
    setStock(filter)
    setQuery('')
    setMenu(false)
  }

  function update(next: Product[]) {
    localStorage.setItem('stockflow', JSON.stringify(next))
    setItems(next)
    browse()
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

  function productRow(p: Product) {
    const level = status(p.quantity)
    const Icon = productIcon(p.name)
    return <article className="product" data-stock={level} key={p.sku}>
      <div className="identity">
        <span className="tile"><Icon/></span>
        <div><strong>{p.name}</strong><small>{p.category}</small></div>
      </div>
      <span className="sku">{p.sku}</span>
      <span className="price" data-label="Price">{money.format(p.price)}</span>
      <span className="quantity" data-label="Stock">{p.quantity}</span>
      <span className="value" data-label="Value">{money.format(p.price * p.quantity)}</span>
      <span className="badge">{level}</span>
      <div className="actions">
        <button aria-label={'Edit ' + p.name} title="Edit" onClick={() => openEditor(p)}><Pencil/></button>
        <button aria-label={'Delete ' + p.name} title="Delete" onClick={() => {
          if (confirm('Delete ' + p.name + '?')) update(items.filter(item => item !== p))
        }}><Trash2/></button>
      </div>
    </article>
  }

  return <div className={dark ? 'app dark' : 'app'} onKeyDown={e => {
    if (e.key === 'Escape') setMenu(false)
  }}>
    {menu && <button className="shade" aria-label="Close navigation" onClick={() => setMenu(false)}/>}
    <aside className={menu ? 'open' : ''}>
      <div className="brand">
        <span className="logo"><Layers/></span>StockFlow
        <button className="mobile" aria-label="Close menu" onClick={() => setMenu(false)}><X/></button>
      </div>
      <nav aria-label="Inventory">
        <h2>Inventory</h2>
        <button aria-pressed={!category && !restock} onClick={() => browse()}>
          <Package/> Products
        </button>
        <button aria-pressed={restock} onClick={() => browse('', 'Needs restock')}>
          <TriangleAlert/> Needs restock <b>{low + empty}</b>
        </button>
        <h2>Categories</h2>
        {categories.map(group =>
          <button key={group} aria-pressed={category === group} onClick={() => browse(group)}>
            <i/>{group}<span>{items.filter(p => p.category === group).length}</span>
          </button>
        )}
      </nav>
      <div className="storage"><Database/> Saved in this browser</div>
    </aside>
    <main>
      <header>
        <button className="mobile" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><Menu/></button>
        <div className="search">
          <Search/>
          <input type="search" aria-label="Search products" placeholder="Search by product name or SKU"
            value={query} onChange={e => setQuery(e.target.value)}/>
        </div>
        <div className="switch theme" role="group" aria-label="Appearance">
          <button aria-label="Light" aria-pressed={!dark} onClick={() => theme(false)}><Sun/><span>Light</span></button>
          <button aria-label="Dark" aria-pressed={dark} onClick={() => theme(true)}><Moon/><span>Dark</span></button>
        </div>
        <span className="avatar">WM</span>
      </header>
      <section className="content">
        <div className="heading">
          <div>
            <h1>{category || (restock ? 'Needs restock' : 'Products')}</h1>
            <p>{restock ? 'Products with five or fewer units left.' : 'Manage inventory, pricing and availability.'}</p>
          </div>
          <button className="outline-btn" disabled={!rows.length} onClick={() => exportRows(rows)}><Download/> Export CSV</button>
          <button className="primary" onClick={() => openEditor()}><Plus/> Add product</button>
        </div>

        <div className="metrics" aria-label="All inventory">
          {cards.map(card => <section key={card.title}>
            <h2><card.icon/>{card.title}</h2>
            <div><strong>{card.value}</strong><small>{card.note}</small></div>
          </section>)}
        </div>

        <div className="toolbar">
          <label className="sort"><ArrowUpDown/>
            <select aria-label="Sort by" value={sort} onChange={e => setSort(e.target.value)}>
              <option value="Default">Sort by</option>
              <option value="Name">Name A–Z</option>
              <option value="Price">Price ↑</option>
              <option value="Quantity">Stock ↑</option>
            </select>
          </label>
          <div className="switch views" role="group" aria-label="View">
            <button aria-label="List" aria-pressed={!grid} onClick={() => setGrid(false)}><List/></button>
            <button aria-label="Grid" aria-pressed={grid} onClick={() => setGrid(true)}><LayoutGrid/></button>
          </div>
          <div className="switch filters" role="group" aria-label="Stock status">
            {filters.map(filter => <button key={filter} aria-pressed={filter === stock}
              onClick={() => setStock(filter)}>{filter}</button>)}
          </div>
        </div>
        <div className={grid ? 'products cards' : 'products rows'}>
          <div className="columns">
            <span>Product name</span><span>SKU</span><span>Unit price</span>
            <span>Stock</span><span className="value">Stock value</span><span>Status</span><span>Actions</span>
          </div>
          {rows.map(productRow)}
        </div>
        {!rows.length && <div className="empty">No products found.
          <button className="outline-btn" onClick={() => browse()}>Clear filters</button>
        </div>}
        <footer>
          <span aria-live="polite">Showing {rows.length} of {items.length} products</span>
          <span>Low stock · 1–5 units</span>
        </footer>
      </section>
    </main>
    <dialog ref={dialog} onClose={() => {
      dialog.current?.querySelector('form')?.reset()
      setEditing(undefined)
    }}>
      <form key={editing?.sku ?? ''} onSubmit={save}>
        <div className="form-title">
          <h2>{editing ? 'Edit' : 'Add'} product</h2>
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
}

createRoot(document.getElementById('root')!).render(<App/>)
