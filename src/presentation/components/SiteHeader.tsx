import { useState } from 'react'
import { CircleUserRound, Leaf, Menu, Search, ShoppingBag, Sprout } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import { Button } from './ui/button'
import { Input } from './ui/input'

export default function SiteHeader() {
  const store = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const role = store.user?.role
  const isStaff = role === 'admin' || role === 'sales'
  const canShop = !role || role === 'customer'
  const closeMenu = () => setMenuOpen(false)
  const homePath = role === 'admin' ? '/admin' : role === 'sales' ? '/admin/leads' : '/'

  return <>
    <div className={`announcement announcement--${role || 'shop'}`}>
      {isStaff ? <><Sprout size={13} /> VIRAR ORGANICS <span>{role === 'admin' ? 'ADMIN WORKSPACE' : 'SALES WORKSPACE'}</span></> : <><Leaf size={13} /> Grown with care, delivered with love <span>Free delivery on orders over ₹999</span></>}
    </div>
    <header className={`site-header site-header--${role || 'shop'}`}>
      <Button variant="ghost" size="icon" className="icon-button mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle menu" aria-expanded={menuOpen}><Menu size={21} /></Button>
      <Link className="brand" to={homePath} onClick={() => { if (canShop) store.setCategory('All'); closeMenu() }}><span className="brand-mark"><Sprout size={24} /></span><span>virar<span className="brand-light">organics</span><small>{isStaff ? 'GROWER OPERATIONS' : 'GOOD FOOD, GOOD ROOTS'}</small></span></Link>
      <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label={isStaff ? `${role} navigation` : 'Shop navigation'}>
        {role === 'admin' && <>
          <NavLink to="/admin" end onClick={closeMenu}>Overview</NavLink>
          <NavLink to="/admin/products" onClick={closeMenu}>Products</NavLink>
          <NavLink to="/admin/orders" onClick={closeMenu}>Orders</NavLink>
          <NavLink to="/admin/leads" onClick={closeMenu}>Leads</NavLink>
          <NavLink to="/admin/staff" onClick={closeMenu}>Staff</NavLink>
        </>}
        {role === 'sales' && <NavLink to="/admin/leads" onClick={closeMenu}>Lead workspace</NavLink>}
        {canShop && <>
          <NavLink to="/" end onClick={() => { store.setCategory('All'); closeMenu() }}>Shop all</NavLink>
          <Button variant="ghost" className="nav-action" onClick={() => { store.setEnquiryOpen(true); closeMenu() }}>Bulk orders</Button>
          {role === 'customer' && <NavLink to="/orders" onClick={closeMenu}>My orders</NavLink>}
        </>}
      </nav>
      <div className="header-actions">
        {canShop && <label className="search-box"><Search size={16} /><Input className="search-input" value={store.search} onChange={(event) => store.setSearch(event.target.value)} placeholder="Find something good" /><kbd>⌘ K</kbd></label>}
        {store.user
          ? <Button variant="ghost" className={`user-chip${isStaff ? ' user-chip--staff' : ''}`} onClick={store.logout}><CircleUserRound size={17} /><span className="user-name">{store.user.name.split(' ')[0]}</span><span className="user-signout">Sign out</span></Button>
          : <Button variant="outline" className="login-trigger" onClick={() => store.setLoginOpen(true)}>Sign in</Button>}
        {canShop && <Button variant="ghost" className="cart-button" onClick={() => store.setCartOpen(true)} aria-label={`Cart, ${store.itemCount} items`}><ShoppingBag size={19} /><span>Bag</span><b>{store.itemCount}</b></Button>}
      </div>
    </header>
  </>
}
