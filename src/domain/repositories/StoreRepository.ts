import type {
  Dashboard,
  DeliveryAddress,
  EnquiryInput,
  Lead,
  Order,
  Product,
  User,
} from '../entities'

export interface StoreRepository {
  getProducts(): Promise<Product[]>
  getProduct(id: string): Promise<Product>
  uploadProductImage(file: File): Promise<string>
  createProduct(input: Omit<Product, '_id'>): Promise<Product>
  updateProduct(id: string, input: Partial<Product>): Promise<Product>
  deleteProduct(id: string): Promise<void>
  submitEnquiry(input: EnquiryInput): Promise<Lead>
  getLeads(): Promise<{ leads: Lead[]; todayFollowUps?: Lead[] }>
  updateLead(id: string, input: Partial<Lead>): Promise<Lead>
  createOrder(input: { items: { product: string; quantity: number }[]; address: DeliveryAddress; paymentMethod: string }): Promise<{
    order: Order
    razorpayOrder?: { id: string; amount: number; currency: string }
    keyId?: string
  }>
  getOrders(admin: boolean): Promise<Order[]>
  updateOrderStatus(id: string, status: string): Promise<Order>
  verifyPayment(input: Record<string, string>): Promise<void>
  getDashboard(): Promise<Dashboard>
  login(identifier: string, password: string): Promise<{ token: string; user: User }>
  register(name: string, email: string, phone: string, password: string): Promise<void>
  createStaffAccount(input: { name: string; email: string; password: string; role: 'admin' | 'sales' }): Promise<User>
  getCurrentUser(): Promise<User>
}
