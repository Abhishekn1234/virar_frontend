import { ArrowRight, ArrowUpRight, Check, Leaf, Plus, ShoppingCart, Sprout, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { resolveImageUrl } from '../../data/httpClient'
import { useStore } from '../hooks/useStore'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`

export default function ShopPage() {
  const store = useStore()
  const canShop = !store.user || store.user.role === 'customer'
  const categories = ['All', ...Array.from(new Set(store.products.map((product) => product.category)))]
  const visibleProducts = store.products.filter((product) =>
    (store.category === 'All' || product.category === store.category)
    && `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(store.search.toLowerCase()))

  return <>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> FROM OUR FARM TO YOUR TABLE</div><h1>A little closer<br />to <em>nature.</em></h1><p>Honest food, grown by people who care.<br className="desktop-break" /> From our little corner of Virar to your kitchen.</p><Button className="button button-dark" onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>Explore the harvest <ArrowRight size={16} /></Button><div className="hero-note"><span className="hero-note-icon"><Sprout size={18} /></span><span><b>Always organic.</b><br />Never the other stuff.</span></div></div>
        <div className="hero-visual"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=90" alt="Freshly harvested organic vegetables" /><div className="hero-stamp"><span>GOOD FOR YOU</span><Sprout size={24} /><span>GOOD FOR EARTH</span></div><div className="hero-caption">HARVEST NO. 08 <span>·</span> NOVEMBER 2026</div></div><div className="hero-index">01 <span>—</span> 04</div>
      </section>
      <section className="trust-strip"><div><Sprout /><span><b>Grown with intention</b><small>Organic from root to leaf</small></span></div><div><Leaf /><span><b>Know your farmer</b><small>People, not supply chains</small></span></div><div><Truck /><span><b>Fresh to your door</b><small>Harvested just for you</small></span></div><div><Check /><span><b>Nothing to hide</b><small>Every ingredient accounted for</small></span></div></section>
      <section className="shop-section" id="shop">
        <div className="section-heading"><div><div className="eyebrow">A THOUGHTFUL LITTLE PANTRY</div><h2>Good things, <em>growing.</em></h2></div></div>
        <div className="shop-controls"><div className="category-list">{categories.map((item) => <Button variant={store.category === item ? 'secondary' : 'ghost'} size="sm" key={item} className={store.category === item ? 'category-active' : ''} onClick={() => store.setCategory(item)}>{item}</Button>)}</div><span className="result-count">{visibleProducts.length} GOOD THINGS</span></div>
        {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product, index) => <Card asChild key={product._id}><article className="product-card">
          <Link className="product-image" to={`/products/${product._id}`} aria-label={`View ${product.name}`}><img src={resolveImageUrl(product.image)} alt={product.name} loading="lazy" /><span className="product-number">{String(index + 1).padStart(2, '0')}</span>{product.stock <= 3 && <span className="stock-tag">{product.stock ? `ONLY ${product.stock} LEFT` : 'SOLD OUT'}</span>}{canShop && <span className="quick-add"><Plus size={18} /></span>}</Link>
          <div className="product-meta"><span>{product.category.toUpperCase()}</span><span>{product.stock > 0 ? 'IN SEASON' : 'SOLD OUT'}</span></div><Link className="product-title" to={`/products/${product._id}`}>{product.name}</Link>
          <div className="product-bottom"><span>{money(product.price)} <small>/ {product.category === 'Fruit' ? 'box' : 'jar'}</small></span>{canShop && <Button variant="secondary" size="icon" aria-label={`Add ${product.name} to bag`} disabled={product.stock < 1} onClick={() => { if (store.setQty(product._id, (store.cart[product._id] || 0) + 1)) toast.success('Added to your bag') }}><Plus size={16} /></Button>}</div>
        </article></Card>)}</div> : <div className="empty-state"><h3>No harvest found.</h3><p>Try a different search or category.</p></div>}
      </section>
      <section className="farm-note"><div className="farm-photo"><img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1100&q=85" alt="Morning light over a green farm" /></div><div className="farm-copy"><div className="eyebrow">A NOTE FROM THE FARM</div><h2>Good food<br />starts <em>somewhere.</em></h2><p>For us, it starts with the soil. With farmers who know each plant by name, and a belief that how food is grown matters just as much as how it tastes.</p><Button variant="link" className="text-link" onClick={() => store.setEnquiryOpen(true)}>Get to know our growers <ArrowUpRight size={15} /></Button><span className="farm-signature">With care, the Virar team</span></div></section>
      <section className="bulk-banner"><span className="bulk-icon"><ShoppingCart size={22} /></span><div><small>FOR THE RESTAURANTS, CAFÉS & GOOD-FOOD PEOPLE</small><h3>Buying for more than a few?</h3><p>Tell us what you need. We’ll find the right harvest for you.</p></div><Button variant="outline" className="button button-outline" onClick={() => store.setEnquiryOpen(true)}>Let’s talk <ArrowRight size={16} /></Button></section>
    </main>
  </>
}
