import { useEffect } from 'react'
import { ArrowLeft, Leaf, Plus, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { resolveImageUrl } from '../../data/httpClient'
import { useStore } from '../hooks/useStore'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`

export default function ProductPage() {
  const { id = '' } = useParams()
  const store = useStore()
  const refreshProducts = store.refreshProducts
  const canShop = !store.user || store.user.role === 'customer'
  const product = store.products.find((item) => item._id === id)
  useEffect(() => { if (!product) void refreshProducts() }, [product, refreshProducts])

  if (!product) return <main className="detail-page"><Link className="back-link" to="/"><ArrowLeft size={16} /> Back to the harvest</Link><div className="empty-state"><h3>That product isn’t here.</h3><p>It may have moved on with the season.</p><Link className="text-link" to="/">Browse the harvest</Link></div></main>
  return <main className="detail-page">
    <Link className="back-link" to="/"><ArrowLeft size={16} /> Back to the harvest</Link>
    <div className="detail-grid"><img src={resolveImageUrl(product.image)} alt={product.name} /><Card asChild><div className="detail-copy"><div className="eyebrow">{product.category.toUpperCase()} · GROWN WITH CARE</div><h1>{product.name}</h1><div className="detail-price">{money(product.price)} <small>per pack</small></div><p>{product.description}</p><div className="detail-stock"><span className={product.stock > 0 ? 'in-stock' : 'out-stock'} />{product.stock > 0 ? `${product.stock} in stock · ready for your table` : 'Currently out of season'}</div>{canShop && <Button className="button button-dark detail-add" disabled={!product.stock} onClick={() => { if (store.setQty(product._id, (store.cart[product._id] || 0) + 1)) store.setCartOpen(true) }}>Add to your bag <Plus size={16} /></Button>}<div className="detail-perks"><span><Leaf size={16} /> Certified organic</span><span><Truck size={16} /> Fresh delivery</span></div></div></Card></div>
  </main>
}
