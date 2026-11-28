import type {
  Dashboard,
  DeliveryAddress,
  EnquiryInput,
  Lead,
  Order,
  Product,
  User,
} from '../../domain/entities'
import type { StoreRepository } from '../../domain/repositories/StoreRepository'
import { httpRequest } from '../httpClient'

export class ApiStoreRepository implements StoreRepository {
  async getProducts() {
    const data = await httpRequest<{ products: Product[] }>('/products')
    return data.products
  }

  async getProduct(id: string) {
    const data = await httpRequest<{ product: Product }>(`/products/${id}`)
    return data.product
  }

  async uploadProductImage(file: File) {
    const formData = new FormData()
    formData.set('image', file)
    const data = await httpRequest<{ image: string }>('/products/upload-image', {
      method: 'POST',
      body: formData,
    })
    return data.image
  }

  async createProduct(input: Omit<Product, '_id'>) {
    const data = await httpRequest<{ product: Product }>('/products', { method: 'POST', body: JSON.stringify(input) })
    return data.product
  }

  async updateProduct(id: string, input: Partial<Product>) {
    const data = await httpRequest<{ product: Product }>(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(input) })
    return data.product
  }

  async deleteProduct(id: string) {
    await httpRequest(`/products/${id}`, { method: 'DELETE' })
  }

  async submitEnquiry(input: EnquiryInput) {
    const data = await httpRequest<{ lead: Lead }>('/leads', { method: 'POST', body: JSON.stringify(input) })
    return data.lead
  }

  getLeads() {
    return httpRequest<{ leads: Lead[]; todayFollowUps: Lead[] }>('/leads')
  }

  async updateLead(id: string, input: Partial<Lead>) {
    const data = await httpRequest<{ lead: Lead }>(`/leads/${id}`, { method: 'PATCH', body: JSON.stringify(input) })
    return data.lead
  }

  createOrder(input: { items: { product: string; quantity: number }[]; address: DeliveryAddress; paymentMethod: string }) {
    return httpRequest<{
      order: Order
      razorpayOrder?: { id: string; amount: number; currency: string }
      keyId?: string
    }>('/orders', { method: 'POST', body: JSON.stringify(input) })
  }

  async getOrders(admin: boolean) {
    const data = await httpRequest<{ orders: Order[] }>(admin ? '/orders' : '/orders/mine')
    return data.orders
  }

  async updateOrderStatus(id: string, status: string) {
    const data = await httpRequest<{ order: Order }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    return data.order
  }

  async verifyPayment(input: Record<string, string>) {
    await httpRequest('/payments/verify', { method: 'POST', body: JSON.stringify(input) })
  }

  async getDashboard() {
    const data = await httpRequest<{ dashboard: Dashboard }>('/dashboard')
    return data.dashboard
  }

  login(identifier: string, password: string) {
    return httpRequest<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    })
  }

  async register(name: string, email: string, phone: string, password: string) {
    await httpRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password }),
    })
  }

  async createStaffAccount(input: { name: string; email: string; password: string; role: 'admin' | 'sales' }) {
    const data = await httpRequest<{ staff: User }>('/users/staff', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    return data.staff
  }

  async getCurrentUser() {
    const data = await httpRequest<{ user: User }>('/auth/me')
    return data.user
  }
}
