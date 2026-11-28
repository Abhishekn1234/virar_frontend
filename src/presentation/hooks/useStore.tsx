import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import type { CartLine, Dashboard, DeliveryAddress, EnquiryInput, Lead, Order, Product, User } from '../../domain/entities'
import { ApiStoreRepository } from '../../data/repositories/ApiStoreRepository'
import { demoProducts } from '../../data/demoProducts'
import {
  editProduct, loadCatalog, loadDashboard, loadLeads, loadOrders, placeCustomerOrder,
  removeProduct, saveLead, saveProduct, submitBulkEnquiry,
} from '../../domain/usecases/storeUseCases'

const repository = new ApiStoreRepository()
const blankAddress: DeliveryAddress = { name: '', phone: '', line: '', city: '', pin: '' }
const blankEnquiry: EnquiryInput = { name: '', phone: '', email: '', product: '', quantity: 1, message: '' }
let razorpayCheckoutPromise: Promise<NonNullable<Window['Razorpay']>> | undefined

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  if (!razorpayCheckoutPromise) {
    razorpayCheckoutPromise = new Promise<NonNullable<Window['Razorpay']>>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onload = () => {
        if (window.Razorpay) resolve(window.Razorpay)
        else {
          script.remove()
          reject(new Error('Razorpay checkout loaded, but its API was unavailable. Please retry.'))
        }
      }
      script.onerror = () => {
        script.remove()
        reject(new Error('Razorpay checkout could not load. Check your connection or browser content blockers, then retry.'))
      }
      document.head.append(script)
    }).catch((error: unknown) => {
      razorpayCheckoutPromise = undefined
      throw error
    })
  }
  return razorpayCheckoutPromise
}

type StoreContextValue = {
  products: Product[]; user: User | null; authReady: boolean; cart: Record<string, number>; cartOpen: boolean
  loginOpen: boolean; enquiryOpen: boolean; loading: boolean; checkout: boolean; orders: Order[]; leads: Lead[]
  todayFollowUps: Lead[]; dashboard: Dashboard | null; search: string; category: string
  address: DeliveryAddress; enquiry: EnquiryInput; itemCount: number; cartItems: CartLine[]; subtotal: number
  setSearch(value: string): void; setCategory(value: string): void; setCartOpen(value: boolean): void
  setLoginOpen(value: boolean): void; setEnquiryOpen(value: boolean): void; setCheckout(value: boolean): void
  setAddress(value: DeliveryAddress): void; setEnquiry(value: EnquiryInput): void
  setQty(id: string, quantity: number): boolean; login(identifier: string, password: string): Promise<void>
  register(name: string, email: string, phone: string, password: string): Promise<void>; logout(): void
  createStaffAccount(input: { name: string; email: string; password: string; role: 'admin' | 'sales' }): Promise<void>
  uploadProductImage(file: File): Promise<string>
  refreshProducts(): Promise<void>; refreshOrders(): Promise<void>; refreshLeads(): Promise<void>; refreshDashboard(): Promise<void>
  submitEnquiry(event: FormEvent<HTMLFormElement>): Promise<void>; placeOrder(event: FormEvent<HTMLFormElement>): Promise<void>
  changeLead(id: string, changes: Partial<Lead>): Promise<void>; changeOrder(id: string, status: string): Promise<void>
  addProduct(event: FormEvent<HTMLFormElement>): Promise<void>; updateProduct(id: string, input: Partial<Product>): Promise<void>
  deleteProduct(id: string): Promise<void>; saveStock(product: Product, input: HTMLInputElement): Promise<void>
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(demoProducts)
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [cartOpen, setCartOpenState] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [enquiryOpen, setEnquiryOpenState] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checkout, setCheckoutState] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [todayFollowUps, setTodayFollowUps] = useState<Lead[]>([])
  const [dashboard, setDashboard] = useState<Dashboard | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [address, setAddress] = useState(blankAddress)
  const [enquiry, setEnquiry] = useState(blankEnquiry)

  const setCartOpen = useCallback((open: boolean) => {
    if (!open) { setCartOpenState(false); return }
    if (user?.role !== 'customer') {
      setLoginOpen(true)
      toast('Sign in as a customer to use your bag')
      return
    }
    setCartOpenState(true)
  }, [user])

  const setCheckout = useCallback((open: boolean) => {
    if (!open) { setCheckoutState(false); return }
    if (user?.role !== 'customer') {
      setLoginOpen(true)
      toast('Sign in as a customer to check out')
      return
    }
    setCheckoutState(true)
  }, [user])

  const setEnquiryOpen = useCallback((open: boolean) => {
    if (open && !user) {
      setLoginOpen(true)
      toast('Sign in to inquire about bulk orders')
      return
    }
    setEnquiryOpenState(open)
  }, [user])

  const refreshProducts = useCallback(async () => {
    try {
      const result = await loadCatalog(repository)
      setProducts(result)
      setCart((current) => {
        const next: Record<string, number> = {}
        for (const [id, count] of Object.entries(current)) {
          const product = result.find((item) => item._id === id)
          if (product && product.stock > 0) next[id] = Math.min(count, product.stock)
        }
        return next
      })
    } catch (error) {
      toast.error(error instanceof Error ? `Could not refresh products: ${error.message}` : 'Could not refresh products')
    }
  }, [])

  const refreshOrders = useCallback(async () => {
    try { setOrders(await loadOrders(repository, user?.role === 'admin')) }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Could not load orders') }
  }, [user])

  const refreshLeads = useCallback(async () => {
    try {
      const result = await loadLeads(repository)
      setLeads(result.leads)
      setTodayFollowUps(result.todayFollowUps || [])
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not load leads') }
  }, [])

  const refreshDashboard = useCallback(async () => {
    try { setDashboard(await loadDashboard(repository)) }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Could not load dashboard') }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('virar-token')
    if (!token) { setAuthReady(true); return }
    repository.getCurrentUser()
      .then((verifiedUser) => {
        setUser(verifiedUser)
        localStorage.setItem('virar-user', JSON.stringify(verifiedUser))
      })
      .catch(() => {
        localStorage.removeItem('virar-token')
        localStorage.removeItem('virar-user')
      })
      .finally(() => setAuthReady(true))
  }, [])

  useEffect(() => { void refreshProducts() }, [refreshProducts])

  const setQty = useCallback((id: string, quantity: number) => {
    if (quantity > 0 && user?.role !== 'customer') {
      setLoginOpen(true)
      toast('Sign in as a customer to add items to your bag')
      return false
    }
    const product = products.find((item) => item._id === id)
    if (quantity > 0 && !product) {
      toast.error('This product is no longer available. Refresh the catalogue and try again.')
      return false
    }
    if (quantity > (product?.stock ?? 0)) {
      toast.error(`Only ${product?.stock ?? 0} ${product?.name ?? 'items'} available`)
      return false
    }
    setCart((current) => {
      if (quantity <= 0) { const next = { ...current }; delete next[id]; return next }
      return { ...current, [id]: quantity }
    })
    return true
  }, [products, user])

  const login = async (identifier: string, password: string) => {
    const result = await repository.login(identifier, password)
    localStorage.setItem('virar-token', result.token)
    localStorage.setItem('virar-user', JSON.stringify(result.user))
    setUser(result.user)
    const accountPhone = result.user.phone
    if (accountPhone) setAddress((current) => ({ ...current, phone: accountPhone }))
    setLoginOpen(false)
    toast.success(`Welcome, ${result.user.name.split(' ')[0]}`)
  }

  const register = async (name: string, email: string, phone: string, password: string) => {
    await repository.register(name, email, phone, password)
    await login(email, password)
  }

  const createStaffAccount = async (input: { name: string; email: string; password: string; role: 'admin' | 'sales' }) => {
    await repository.createStaffAccount(input)
    toast.success(`${input.role === 'admin' ? 'Admin' : 'Sales Executive'} account created`)
  }

  const uploadProductImage = (file: File) => repository.uploadProductImage(file)

  const logout = () => {
    localStorage.removeItem('virar-token')
    localStorage.removeItem('virar-user')
    setUser(null)
    setCart({})
    setCartOpenState(false)
    setCheckoutState(false)
    setEnquiryOpenState(false)
    toast.success('You have signed out')
  }

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user) {
      setLoginOpen(true)
      toast('Sign in to inquire about bulk orders')
      return
    }
    setLoading(true)
    try {
      await submitBulkEnquiry(repository, enquiry)
      toast.success('Thank you! Our team will be in touch shortly.')
      setEnquiryOpenState(false)
      setEnquiry(blankEnquiry)
      if (user?.role === 'admin' || user?.role === 'sales') void refreshLeads()
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not send enquiry') }
    finally { setLoading(false) }
  }

  const placeOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!user) { setLoginOpen(true); toast('Sign in to place your order'); return }
    if (user.role !== 'customer') { toast.error('Only customer accounts can place orders.'); return }
    const paymentMethod = (new FormData(event.currentTarget).get('payment') as string | null) || 'cod'
    setLoading(true)
    try {
      const RazorpayCheckout = paymentMethod === 'razorpay' ? await loadRazorpayCheckout() : undefined
      const result = await placeCustomerOrder(repository, cartItems.map(({ product, quantity }) => ({ product: product._id, quantity })), address, paymentMethod)
      if (paymentMethod === 'razorpay') {
        if (!result.razorpayOrder || !result.keyId || !RazorpayCheckout) {
          throw new Error('Razorpay order details were not returned. Please try again or choose Cash on Delivery.')
        }
        const checkoutInstance = new RazorpayCheckout({
          key: result.keyId, amount: result.razorpayOrder.amount, currency: result.razorpayOrder.currency,
          name: 'Virar Organics', description: 'A little closer to nature', order_id: result.razorpayOrder.id,
          handler: async (payment) => {
            try {
              await repository.verifyPayment({ ...payment, orderId: result.order._id })
              setCart({}); setCheckout(false); setCartOpen(false)
              toast.success('Payment successful — thank you!')
              await Promise.all([refreshProducts(), refreshOrders()])
            } catch (error) { toast.error(error instanceof Error ? error.message : 'Payment verification failed') }
          },
          modal: { ondismiss: () => toast('Payment window closed. Your order is saved as pending.') },
        })
        checkoutInstance.open()
      } else {
        setCart({}); setCheckout(false); setCartOpen(false)
        toast.success('Order placed! We’ll be in touch soon.')
        await Promise.all([refreshProducts(), refreshOrders()])
      }
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not place order') }
    finally { setLoading(false) }
  }

  const changeLead = async (id: string, changes: Partial<Lead>) => {
    try {
      const updated = await saveLead(repository, id, changes)
      setLeads((current) => current.map((lead) => lead._id === id ? updated : lead))
      const today = new Date()
      const todayDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
      setTodayFollowUps((current) => {
        const withoutUpdated = current.filter((lead) => lead._id !== id)
        return updated.followUpDate?.slice(0, 10) === todayDate ? [...withoutUpdated, updated] : withoutUpdated
      })
      if (user?.role === 'admin') void refreshDashboard()
      toast.success('Lead updated')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not update lead') }
  }

  const changeOrder = async (id: string, status: string) => {
    try {
      const updated = await repository.updateOrderStatus(id, status)
      setOrders((current) => current.map((order) => order._id === id ? updated : order))
      await refreshProducts()
      if (user?.role === 'admin') void refreshDashboard()
      toast.success('Order status updated')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not update order') }
  }

  const addProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const imageFile = formData.get('image')
    try {
      if (!(imageFile instanceof File) || !imageFile.size) {
        throw new Error('Choose a product image to upload')
      }
      const image = await uploadProductImage(imageFile)
      const created = await saveProduct(repository, {
        name: String(formData.get('name')),
        category: String(formData.get('category')),
        description: String(formData.get('description') || ''),
        image,
        price: Number(formData.get('price')),
        stock: Number(formData.get('stock')),
      })
      setProducts((current) => [created, ...current])
      form.reset()
      toast.success('Product added')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not add product') }
  }

  const updateProduct = async (id: string, input: Partial<Product>) => {
    const updated = await editProduct(repository, id, input)
    setProducts((current) => current.map((product) => product._id === id ? updated : product))
    toast.success('Product updated')
  }

  const deleteProduct = async (id: string) => {
    try {
      await removeProduct(repository, id)
      setProducts((current) => current.filter((product) => product._id !== id))
      toast.success('Product deleted')
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Could not delete product') }
  }

  const saveStock = async (product: Product, input: HTMLInputElement) => {
    const stock = Number(input.value)
    if (!input.value.trim() || !Number.isSafeInteger(stock) || stock < 0) {
      toast.error('Stock must be a non-negative whole number')
      input.value = String(product.stock)
      return
    }
    try {
      const updated = await editProduct(repository, product._id, { stock })
      setProducts((current) => current.map((item) => item._id === product._id ? updated : item))
      setCart((current) => {
        const quantity = current[product._id]
        if (!quantity || updated.stock >= quantity) return current
        if (!updated.stock) { const next = { ...current }; delete next[product._id]; return next }
        return { ...current, [product._id]: updated.stock }
      })
      toast.success('Stock updated')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Stock update failed')
      input.value = String(product.stock)
    }
  }

  const cartItems = useMemo(() => products.flatMap((product) => cart[product._id] ? [{ product, quantity: cart[product._id] }] : []), [products, cart])
  const value: StoreContextValue = {
    products, user, authReady, cart, cartOpen, loginOpen, enquiryOpen, loading, checkout, orders, leads, todayFollowUps,
    dashboard, search, category, address, enquiry, itemCount: Object.values(cart).reduce((total, count) => total + count, 0),
    cartItems, subtotal: cartItems.reduce((sum, line) => sum + line.product.price * line.quantity, 0),
    setSearch, setCategory, setCartOpen, setLoginOpen, setEnquiryOpen, setCheckout, setAddress, setEnquiry,
    setQty, login, register, logout,     createStaffAccount, uploadProductImage, refreshProducts, refreshOrders, refreshLeads, refreshDashboard,
    submitEnquiry, placeOrder, changeLead, changeOrder, addProduct, updateProduct, deleteProduct, saveStock,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}
