import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, Minus, Plus, ShoppingBag, UserRound, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { resolveImageUrl } from '../../data/httpClient'
import type { EnquiryInput } from '../../domain/entities'
import { useStore } from '../hooks/useStore'
import PasswordInput from './PasswordInput'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`
const selectClass = 'h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700'

function Modal({
  children,
  className,
  labelledBy,
  ariaLabel,
  placement = 'center',
  onClose,
}: {
  children: ReactNode
  className: string
  labelledBy?: string
  ariaLabel?: string
  placement?: 'center' | 'right'
  onClose: () => void
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const focusableElements = () => Array.from(contentRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key === 'Tab') {
        const elements = focusableElements()
        if (!elements.length) {
          event.preventDefault()
          return
        }
        const first = elements[0]
        const last = elements[elements.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    focusableElements()[0]?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [])

  return <div
    className={`fixed inset-0 z-50 flex bg-black/45 p-0 backdrop-blur-[2px] sm:p-4 ${placement === 'right' ? 'items-stretch justify-end' : 'items-center justify-center'}`}
    onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}
  >
    <div ref={contentRef} role="dialog" aria-modal="true" aria-labelledby={labelledBy} aria-label={ariaLabel} className={className}>
      {children}
    </div>
  </div>
}

export function CartDrawer() {
  const store = useStore()
  const canShop = !store.user || store.user.role === 'customer'
  const canCheckout = store.user?.role === 'customer'
  const { cartOpen, checkout, setCartOpen, setCheckout } = store

  useEffect(() => {
    if (!canShop && cartOpen) {
      setCartOpen(false)
      setCheckout(false)
    } else if (!canCheckout && checkout) {
      setCheckout(false)
    }
  }, [canShop, canCheckout, cartOpen, checkout, setCartOpen, setCheckout])

  if (!canShop || !cartOpen) return null

  return <Modal placement="right" className="cart-drawer" ariaLabel="Shopping bag" onClose={() => setCartOpen(false)}>
      <div className="drawer-heading"><div><div className="eyebrow">{store.itemCount} THOUGHTFUL THINGS</div><h2>{store.checkout ? 'Delivery details' : 'Your little bag.'}</h2></div><button type="button" className="icon-button" aria-label="Close bag" onClick={() => setCartOpen(false)}><X size={20} /></button></div>
      {!store.checkout ? <>
        <div className="cart-items">
          {store.cartItems.length ? store.cartItems.map(({ product, quantity }) => <div className="cart-item" key={product._id}>
            <img src={resolveImageUrl(product.image)} alt="" /><div className="cart-item-info"><small>{product.category.toUpperCase()}</small><b>{product.name}</b><span>{money(product.price)}</span>
              <div className="quantity-control"><Button variant="ghost" size="icon" aria-label="Remove one" onClick={() => store.setQty(product._id, quantity - 1)}><Minus size={12} /></Button><span>{quantity}</span><Button variant="ghost" size="icon" aria-label={`Add one ${product.name}`} disabled={quantity >= product.stock} onClick={() => store.setQty(product._id, quantity + 1)}><Plus size={12} /></Button></div>
            </div><Button variant="ghost" size="icon" className="icon-button remove-item" onClick={() => store.setQty(product._id, 0)} aria-label={`Remove ${product.name}`}><X size={15} /></Button>
          </div>) : <div className="empty-state"><ShoppingBag size={26} /><h3>Your bag is taking a breather.</h3><p>Add something fresh from the harvest.</p></div>}
        </div>
        <div className="cart-footer"><p><span>Subtotal</span><b>{money(store.subtotal)}</b></p><small>{canCheckout ? 'Delivery calculated at checkout.' : 'Sign in to place an order.'}</small>{canCheckout && <Button className="button button-dark checkout-submit" disabled={!store.cartItems.length} onClick={() => store.setCheckout(true)}>Continue to checkout <span>{money(store.subtotal)}</span></Button>}</div>
      </> : <form className="checkout-form" onSubmit={store.placeOrder}>
        <div className="checkout-summary"><p><span>{store.itemCount} items</span><span>{money(store.subtotal)}</span></p><b><span>Total</span><span>{money(store.subtotal)}</span></b></div>
        <Label>Full name<Input required value={store.address.name} onChange={(event) => store.setAddress({ ...store.address, name: event.target.value })} /></Label>
        <Label>Phone number<Input required type="tel" value={store.address.phone} onChange={(event) => store.setAddress({ ...store.address, phone: event.target.value })} /></Label>
        <Label>Delivery address<Input required value={store.address.line} onChange={(event) => store.setAddress({ ...store.address, line: event.target.value })} /></Label>
        <div className="address-row"><Label>City<Input required value={store.address.city} onChange={(event) => store.setAddress({ ...store.address, city: event.target.value })} /></Label><Label>PIN code<Input required inputMode="numeric" value={store.address.pin} onChange={(event) => store.setAddress({ ...store.address, pin: event.target.value })} /></Label></div>
        <div className="payment-choice"><b>Payment method</b><label><input type="radio" name="payment" value="cod" defaultChecked /> Cash on Delivery</label><label><input type="radio" name="payment" value="razorpay" /> Pay online (test mode)</label></div>
        <Button className="button button-dark checkout-submit" disabled={store.loading}>{store.loading ? 'Placing order…' : `Place order · ${money(store.subtotal)}`}</Button>
        <Button variant="ghost" type="button" className="continue-shopping" onClick={() => store.setCheckout(false)}><ArrowLeft size={13} /> Back to bag</Button>
      </form>}
  </Modal>
}

export function LoginDialog() {
  const store = useStore()
  const [registerMode, setRegisterMode] = useState(false)
  const [busy, setBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [registerRole, setRegisterRole] = useState<'customer' | 'admin' | 'sales'>('customer')
  if (!store.loginOpen) return null
  const resetForm = () => {
    setEmail('')
    setPhone('')
    setPassword('')
    setRegisterRole('customer')
    setRegisterMode(false)
  }
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    try {
      if (registerMode) {
        if (registerRole !== 'customer') return
        const name = new FormData(event.currentTarget).get('name')
        await store.register(String(name), email, phone, password)
      } else await store.login(email, password)
      resetForm()
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not authenticate') }
    finally { setBusy(false) }
  }
  return <Modal className="form-modal login-modal" labelledBy="auth-title" onClose={() => store.setLoginOpen(false)}>
      <button type="button" className="modal-close icon-button" aria-label="Close sign in" onClick={() => store.setLoginOpen(false)}><X size={18} /></button>
      <span className="login-icon"><UserRound size={21} /></span><div className="eyebrow">A SEAT AT OUR TABLE</div><h2 id="auth-title">{registerMode ? 'Join us.' : 'Welcome back.'}</h2><p>{registerMode ? 'Create an account to order from the harvest.' : 'Sign in to find your orders and favourites.'}</p>
      <form className="enquiry-form" onSubmit={submit}>
        {registerMode && <Label>Your name<Input name="name" required autoComplete="name" /></Label>}
        {registerMode && <Label>Mobile number<Input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" pattern="(?:\+?91[\s-]?)?[6-9][0-9]{9}" maxLength={14} required value={phone} onChange={(event) => setPhone(event.target.value)} /></Label>}
        {registerMode && <Label>Account role<select className={selectClass} value={registerRole} onChange={(event) => {
          if (event.target.value === 'customer' || event.target.value === 'admin' || event.target.value === 'sales') setRegisterRole(event.target.value)
        }}>
          <option value="customer">Customer</option><option value="sales">Sales Executive</option><option value="admin">Admin</option>
        </select></Label>}
        <Label>{registerMode ? 'Email address' : 'Email address or mobile number'}<Input name={registerMode ? 'email' : 'identifier'} type={registerMode ? 'email' : 'text'} required autoComplete={registerMode ? 'email' : 'username'} placeholder={registerMode ? 'you@example.com' : 'you@example.com or 9876543210'} value={email} onChange={(event) => setEmail(event.target.value)} /></Label>
        <Label>Password<PasswordInput name="password" required minLength={registerMode ? 8 : 1} maxLength={72} autoComplete={registerMode ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} /></Label>
        {registerMode && registerRole !== 'customer' && <p className="role-notice">Staff accounts can only be created by an Admin. Ask an administrator to add this account from Workspace → Staff accounts.</p>}
        <Button className="button button-dark checkout-submit" disabled={busy || (registerMode && registerRole !== 'customer')}>{busy ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}</Button>
      </form>
      <Button variant="link" className="auth-switch" onClick={() => setRegisterMode((current) => !current)}>{registerMode ? 'Already have an account? Sign in' : 'New here? Create an account'}</Button>
  </Modal>
}

export function EnquiryDialog() {
  const store = useStore()
  if (!store.enquiryOpen) return null
  const update = (key: Exclude<keyof EnquiryInput, 'quantity'>, value: string) => store.setEnquiry({ ...store.enquiry, [key]: value })
  return <Modal className="form-modal" labelledBy="enquiry-title" onClose={() => store.setEnquiryOpen(false)}>
      <button type="button" className="modal-close icon-button" aria-label="Close enquiry" onClick={() => store.setEnquiryOpen(false)}><X size={18} /></button>
      <div className="eyebrow">FOR GOOD-FOOD PEOPLE</div><h2 id="enquiry-title">Let’s talk harvest.</h2><p>Tell us what you’re looking for and our team will be in touch.</p>
      <form className="enquiry-form" onSubmit={store.submitEnquiry}>
        <Label>Your name<Input required value={store.enquiry.name} onChange={(event) => update('name', event.target.value)} /></Label>
        <div className="address-row"><Label>Phone<Input required type="tel" value={store.enquiry.phone} onChange={(event) => update('phone', event.target.value)} /></Label><Label>Email<Input type="email" value={store.enquiry.email} onChange={(event) => update('email', event.target.value)} /></Label></div>
        <div className="address-row">
          <Label>Product
            <select className={selectClass} required value={store.enquiry.product} onChange={(event) => update('product', event.target.value)}>
              <option value="" disabled>Select a product</option>
              {store.products.map((product) => <option key={product._id} value={product.name}>{product.name}</option>)}
              <option value="Other / not listed">Other / not listed</option>
            </select>
          </Label>
          <Label>Quantity<Input required type="number" min="1" value={store.enquiry.quantity} onChange={(event) => store.setEnquiry({ ...store.enquiry, quantity: Number(event.target.value) })} /></Label>
        </div>
        <Label>Anything else?<Textarea value={store.enquiry.message} onChange={(event) => update('message', event.target.value)} /></Label>
        <Button className="button button-dark checkout-submit" disabled={store.loading}>{store.loading ? 'Sending…' : 'Send enquiry'}</Button>
      </form>
  </Modal>
}
