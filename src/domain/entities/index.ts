export type UserRole = 'admin' | 'sales' | 'customer'
export type OrderStatus = 'Pending' | 'Paid' | 'Shipped' | 'Delivered' | 'Cancelled'
export type LeadStatus = 'New' | 'Contacted' | 'Converted' | 'Lost'

export type Product = {
  _id: string
  name: string
  category: string
  price: number
  stock: number
  description: string
  image: string
  featured?: boolean
}

export type User = {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
}

export type Lead = {
  _id: string
  name: string
  phone: string
  email?: string
  product?: string
  quantity: number
  message?: string
  status: LeadStatus
  followUpDate?: string
  notes?: string
}

export type Order = {
  _id: string
  items: { name: string; quantity: number }[]
  total: number
  status: OrderStatus
  createdAt: string
  paymentMethod: 'cod' | 'razorpay'
  paymentStatus?: string
  user?: { name: string; email: string } | string
}

export type Dashboard = {
  totalOrdersToday: number
  revenueThisMonth: number
  newLeads: number
  totalOrders: number
  pendingOrders: number
  allTimeRevenue: number
  leads: {
    total: number
    new: number
    contacted: number
    converted: number
    lost: number
  }
  products: {
    total: number
    lowStock: number
    unitsInStock: number
  }
  totalCustomers: number
  ordersByStatus: {
    pending: number
    paid: number
    shipped: number
    delivered: number
    cancelled: number
  }
}

export type DeliveryAddress = {
  name: string
  phone: string
  line: string
  city: string
  pin: string
}

export type EnquiryInput = {
  name: string
  phone: string
  email: string
  product: string
  quantity: number
  message: string
}

export type CartLine = { product: Product; quantity: number }
