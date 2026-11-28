import type { StoreRepository } from '../repositories/StoreRepository'
import type { DeliveryAddress, EnquiryInput, Lead, Product } from '../entities'

export const loadCatalog = (repository: StoreRepository) => repository.getProducts()
export const loadOrders = (repository: StoreRepository, isAdmin: boolean) => repository.getOrders(isAdmin)
export const loadLeads = (repository: StoreRepository) => repository.getLeads()
export const loadDashboard = (repository: StoreRepository) => repository.getDashboard()
export const submitBulkEnquiry = (repository: StoreRepository, input: EnquiryInput) => repository.submitEnquiry(input)
export const saveLead = (repository: StoreRepository, id: string, input: Partial<Lead>) => repository.updateLead(id, input)
export const saveProduct = (repository: StoreRepository, input: Omit<Product, '_id'>) => repository.createProduct(input)
export const editProduct = (repository: StoreRepository, id: string, input: Partial<Product>) => repository.updateProduct(id, input)
export const removeProduct = (repository: StoreRepository, id: string) => repository.deleteProduct(id)
export const placeCustomerOrder = (
  repository: StoreRepository,
  items: { product: string; quantity: number }[],
  address: DeliveryAddress,
  paymentMethod: string,
) => repository.createOrder({ items, address, paymentMethod })
