import { useState, type FormEvent } from 'react'
import { CalendarClock, MessageCircle, PackageCheck, Pencil, ShoppingBag, UsersRound, Boxes, CircleDollarSign, ClipboardList, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import type { Lead, LeadStatus, OrderStatus, Product } from '../../domain/entities'
import { resolveImageUrl } from '../../data/httpClient'
import { useStore } from '../hooks/useStore'
import { EmptyState, FollowUpList, MetricCard, PanelHeading, StatusBadge } from './WorkspaceUI'
import PasswordInput from './PasswordInput'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Label } from './ui/label'

const formatMoney = (value: number) => `₹${value.toLocaleString('en-IN')}`
const selectClass = 'h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700'

const orderTransitions: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Paid', 'Cancelled'],
  Paid: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
}

const leadStatuses: LeadStatus[] = ['New', 'Contacted', 'Converted', 'Lost']
const defaultProductCategories = ['Dairy', 'Fruit', 'Grains', 'Pantry', 'Spices']

function ProductCategorySelect({
  categories,
  defaultValue,
  placeholder,
}: {
  categories: string[]
  defaultValue?: string
  placeholder?: string
}) {
  return <select
    name="category"
    aria-label="Category"
    className={selectClass}
    defaultValue={defaultValue ?? ''}
    required
  >
    <option value="" disabled>{placeholder ?? 'Select a category'}</option>
    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
  </select>
}

function ProductEditor({
  product,
  onSave,
  onCancel,
}: {
  product: Product
  onSave: (input: Partial<Product>) => Promise<void>
  onCancel: () => void
}) {
  const store = useStore()
  const [busy, setBusy] = useState(false)
  const categories = Array.from(new Set([...defaultProductCategories, ...store.products.map((item) => item.category)]))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setBusy(true)

    try {
      const selectedImage = values.get('image')
      const image = selectedImage instanceof File && selectedImage.size
        ? await store.uploadProductImage(selectedImage)
        : product.image
      await onSave({
        name: String(values.get('name')),
        category: String(values.get('category')),
        price: Number(values.get('price')),
        stock: Number(values.get('stock')),
        description: String(values.get('description')),
        image,
      })
      onCancel()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update product')
    } finally {
      setBusy(false)
    }
  }

  return <form className="add-product-form product-edit-form" onSubmit={submit}>
    <Input name="name" aria-label="Product name" defaultValue={product.name} required />
    <ProductCategorySelect categories={categories} defaultValue={product.category} />
    <Input name="price" aria-label="Price" type="number" min="0" step="0.01" defaultValue={product.price} required />
    <Input name="stock" aria-label="Stock" type="number" min="0" step="1" defaultValue={product.stock} required />
    <Label className="file-field">
      <span>Replace product image <small>PNG, JPEG or WebP · up to 5 MB</small></span>
      <Input name="image" aria-label="Replace product image" type="file" accept="image/png,image/jpeg,image/webp" />
    </Label>
    <Input name="description" aria-label="Description" defaultValue={product.description} />
    <Button className="button button-dark" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
    <Button className="button button-outline" variant="outline" type="button" onClick={onCancel}>Cancel</Button>
  </form>
}

export function StaffAccountForm() {
  const store = useStore()
  const [busy, setBusy] = useState(false)
  const [role, setRole] = useState<'admin' | 'sales'>('sales')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = new FormData(form)
    setBusy(true)

    try {
      await store.createStaffAccount({
        name: String(values.get('name')),
        email: String(values.get('email')),
        password: String(values.get('password')),
        role,
      })
      form.reset()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create staff account')
    } finally {
      setBusy(false)
    }
  }

  return <Card asChild><section className="workspace-panel">
    <PanelHeading
      eyebrow="TEAM ACCESS"
      title="Create a staff account"
      description="Give a teammate access to the workspace."
    />
    <p className="staff-account-note">Only admins can create Admin and Sales Executive accounts. Customers can sign up from the storefront.</p>
    <form className="add-product-form staff-account-form" onSubmit={submit}>
      <Input name="name" placeholder="Full name" autoComplete="name" aria-label="Full name" required maxLength={120} />
      <Input name="email" placeholder="Email address" type="email" autoComplete="email" aria-label="Email address" required maxLength={254} />
      <PasswordInput name="password" placeholder="Initial password (8+ characters)" autoComplete="new-password" aria-label="Initial password" required minLength={8} maxLength={72} />
      <select
        className={selectClass}
        aria-label="Staff role"
        value={role}
        onChange={(event) => {
          if (event.target.value === 'admin' || event.target.value === 'sales') setRole(event.target.value)
        }}
      >
        <option value="sales">Sales Executive</option>
        <option value="admin">Admin</option>
      </select>
      <Button className="button button-dark" disabled={busy}>{busy ? 'Creating…' : 'Create staff account'}</Button>
    </form>
  </section></Card>
}

export function DashboardOverview() {
  const { dashboard, leads, todayFollowUps, orders } = useStore()
  const newLeadCount = dashboard?.newLeads ?? leads.filter((lead) => lead.status === 'New').length

  return <div className="admin-section-stack">
    <section className="stats-grid" aria-label="Business summary">
      <MetricCard
        label="Orders today"
        value={dashboard?.totalOrdersToday ?? 0}
        helper={`${dashboard?.pendingOrders ?? 0} pending`}
        icon={PackageCheck}
      />
      <MetricCard
        label="Revenue this month"
        value={formatMoney(dashboard?.revenueThisMonth ?? 0)}
        helper={`${formatMoney(dashboard?.allTimeRevenue ?? 0)} all time`}
        icon={CircleDollarSign}
      />
      <MetricCard
        label="Total orders"
        value={dashboard?.totalOrders ?? 0}
        helper={`${dashboard?.ordersByStatus?.delivered ?? 0} delivered`}
        icon={ShoppingBag}
      />
      <MetricCard
        label="Customers"
        value={dashboard?.totalCustomers ?? 0}
        helper="Registered customer accounts"
        icon={UsersRound}
      />
      <MetricCard
        label="Products"
        value={dashboard?.products?.total ?? 0}
        helper={`${dashboard?.products?.unitsInStock ?? 0} units in stock`}
        icon={Boxes}
      />
      <MetricCard
        label="Low stock"
        value={dashboard?.products?.lowStock ?? 0}
        helper="Products with 5 or fewer units"
        icon={ClipboardList}
      />
      <MetricCard
        label="All leads"
        value={dashboard?.leads?.total ?? leads.length}
        helper={`${newLeadCount} waiting for a reply`}
        icon={MessageCircle}
      />
    </section>
    <Card asChild><section className="workspace-panel dashboard-breakdown">
      <PanelHeading
        eyebrow="BUSINESS SNAPSHOT"
        title="All status totals"
        description="A current count of every order and lead status."
      />
      <div className="breakdown-grid">
        <div>
          <h3>Orders</h3>
          <dl>
            <div><dt>Pending</dt><dd>{dashboard?.ordersByStatus?.pending ?? 0}</dd></div>
            <div><dt>Paid</dt><dd>{dashboard?.ordersByStatus?.paid ?? 0}</dd></div>
            <div><dt>Shipped</dt><dd>{dashboard?.ordersByStatus?.shipped ?? 0}</dd></div>
            <div><dt>Delivered</dt><dd>{dashboard?.ordersByStatus?.delivered ?? 0}</dd></div>
            <div><dt>Cancelled</dt><dd>{dashboard?.ordersByStatus?.cancelled ?? 0}</dd></div>
          </dl>
        </div>
        <div>
          <h3>Leads</h3>
          <dl>
            <div><dt>New</dt><dd>{dashboard?.leads?.new ?? newLeadCount}</dd></div>
            <div><dt>Contacted</dt><dd>{dashboard?.leads?.contacted ?? 0}</dd></div>
            <div><dt>Converted</dt><dd>{dashboard?.leads?.converted ?? 0}</dd></div>
            <div><dt>Lost</dt><dd>{dashboard?.leads?.lost ?? 0}</dd></div>
          </dl>
        </div>
      </div>
    </section></Card>
    <Card asChild><section className="workspace-panel dashboard-recent-orders">
      <PanelHeading
        eyebrow="LATEST ACTIVITY"
        title="Recent orders"
        description="The latest customer purchases across the store."
        action={<Link className="text-link" to="/admin/orders">All orders</Link>}
      />
      {orders.length
        ? <div className="recent-order-list">{orders.slice(0, 5).map((order) =>
          <article key={order._id}>
            <div>
              <b>#{order._id.slice(-7).toUpperCase()}</b>
              <span>{typeof order.user === 'object' ? order.user.name : 'Customer'}</span>
            </div>
            <span>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
            <strong>{formatMoney(order.total)}</strong>
            <StatusBadge value={order.status} />
          </article>)}
        </div>
        : <EmptyState title="No orders yet" description="Customer purchases will appear here." />}
    </section></Card>
    <FollowUpList leads={todayFollowUps} />
  </div>
}

function SalesDashboardSummary({ leads }: { leads: Lead[] }) {
  const { todayFollowUps } = useStore()
  const total = leads.length
  const converted = leads.filter((lead) => lead.status === 'Converted').length
  const conversionRate = total ? `${Math.round((converted / total) * 100)}%` : '0%'

  return <section className="stats-grid sales-stats" aria-label="Sales pipeline summary">
    <MetricCard label="Total leads" value={total} helper="In the current lead list" icon={UsersRound} />
    <MetricCard label="New leads" value={leads.filter((lead) => lead.status === 'New').length} helper="Need a first response" icon={MessageCircle} />
    <MetricCard label="In progress" value={leads.filter((lead) => lead.status === 'Contacted').length} helper="Customers contacted" icon={ClipboardList} />
    <MetricCard label="Converted" value={converted} helper={`${conversionRate} of current leads`} icon={PackageCheck} />
    <MetricCard label="Today's follow-ups" value={todayFollowUps.length} helper="Scheduled for today" icon={CalendarClock} />
  </section>
}

export function ProductManagement() {
  const store = useStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const categories = Array.from(new Set([...defaultProductCategories, ...store.products.map((product) => product.category)]))

  return <Card asChild><section className="workspace-panel">
    <PanelHeading
      eyebrow="CATALOGUE"
      title="Products"
      description="Add products and keep stock levels up to date."
    />
    <form className="add-product-form" onSubmit={store.addProduct}>
      <Input name="name" placeholder="Product name" aria-label="Product name" required />
      <ProductCategorySelect categories={categories} />
      <Input name="price" placeholder="Price (₹)" aria-label="Price in rupees" type="number" min="0" step="0.01" required />
      <Input name="stock" placeholder="Stock" aria-label="Stock quantity" type="number" min="0" step="1" required />
      <Label className="file-field">
        <span>Product image <small>PNG, JPEG or WebP · up to 5 MB</small></span>
        <Input name="image" aria-label="Product image" type="file" accept="image/png,image/jpeg,image/webp" required />
      </Label>
      <Input name="description" placeholder="Description" aria-label="Description" />
      <Button className="button button-dark">Add product</Button>
    </form>

    {store.products.length
      ? <div className="data-table product-list" aria-label="Product inventory">
        {store.products.map((product) => <article className="product-admin-item" key={product._id}>
          <div className="product-admin-row">
            <img src={resolveImageUrl(product.image)} alt="" />
            <span className="product-admin-details">
              <b>{product.name}</b>
              <small>{product.category} · {formatMoney(product.price)}</small>
            </span>
            <Label className="stock-control">Stock
              <Input
                aria-label={`${product.name} stock`}
                type="number"
                min="0"
                step="1"
                defaultValue={product.stock}
                onBlur={(event) => void store.saveStock(product, event.currentTarget)}
              />
            </Label>
            <Button
              variant="ghost"
              size="icon"
              className="icon-button"
              aria-label={`Edit ${product.name}`}
              onClick={() => setEditingId(editingId === product._id ? null : product._id)}
            ><Pencil size={15} /></Button>
            <Button
              variant="ghost"
              size="icon"
              className="icon-button"
              aria-label={`Delete ${product.name}`}
              onClick={() => {
                if (window.confirm(`Delete ${product.name}?`)) void store.deleteProduct(product._id)
              }}
            ><Trash2 size={15} /></Button>
          </div>
          {editingId === product._id && <ProductEditor
            product={product}
            onSave={(input) => store.updateProduct(product._id, input)}
            onCancel={() => setEditingId(null)}
          />}
        </article>)}
      </div>
      : <EmptyState
        title="Your catalogue is ready for its first product."
        description="Use the form above to add something to your harvest."
      />}
  </section></Card>
}

export function OrderManagement() {
  const { orders, changeOrder } = useStore()

  return <Card asChild><section className="workspace-panel">
    <PanelHeading
      eyebrow="FULFILMENT"
      title="Orders"
      description="Review customer purchases and update their fulfilment status."
    />
    {orders.length
      ? <div className="data-table order-list">
        {orders.map((order) => <article className="order-row admin-order" key={order._id}>
          <span className="order-number">#{order._id.slice(-7).toUpperCase()}</span>
          <span className="order-items">
            {order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}
            <small className="order-customer">{typeof order.user === 'object' ? order.user.name : ''}</small>
          </span>
          <b>{formatMoney(order.total)}</b>
          <select
            className={selectClass}
            aria-label={`Order ${order._id} status`}
            value={order.status}
            onChange={(event) => void changeOrder(order._id, event.target.value as OrderStatus)}
          >
            {[order.status, ...orderTransitions[order.status]].map((status) =>
              <option key={status} value={status}>{status}</option>)}
          </select>
        </article>)}
      </div>
      : <EmptyState title="No orders yet" description="Customer orders will appear here when they come in." />}
  </section></Card>
}

function LeadCard({ lead }: { lead: Lead }) {
  const { changeLead } = useStore()
  const [status, setStatus] = useState<LeadStatus>(lead.status)
  const [notes, setNotes] = useState(lead.notes || '')
  const [followUpDate, setFollowUpDate] = useState(lead.followUpDate?.slice(0, 10) || '')

  const save = () => changeLead(lead._id, {
    status,
    notes,
    followUpDate: followUpDate || undefined,
  }).catch((error: unknown) => toast.error(error instanceof Error ? error.message : 'Could not save lead'))

  return <Card asChild><article className="lead-card">
    <div className="lead-top">
      <div>
        <span className="lead-product">{lead.product || 'Bulk order'} · {lead.quantity} units</span>
        <h3>{lead.name}</h3>
      </div>
      <StatusBadge value={status} />
    </div>
    <div className="lead-contact">
      <a href={`tel:${lead.phone}`}>{lead.phone}</a>
      {lead.email && <a href={`mailto:${lead.email}`}>{lead.email}</a>}
    </div>
    {lead.message && <p className="lead-message">{lead.message}</p>}
    <Label className="lead-notes-label">Team notes
      <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add a note for the team" />
    </Label>
    <div className="lead-actions">
      <Label>Status
        <select
          className={selectClass}
          aria-label={`Status for ${lead.name}`}
          value={status}
          onChange={(event) => setStatus(event.target.value as LeadStatus)}
        >
          {leadStatuses.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </Label>
      <Label>Follow up
        <Input type="date" value={followUpDate} onChange={(event) => setFollowUpDate(event.target.value)} />
      </Label>
      <Button className="button button-dark" onClick={() => void save()}>Save updates</Button>
    </div>
  </article></Card>
}

export function LeadManagement() {
  const { leads, todayFollowUps, user } = useStore()

  return <div className="admin-section-stack">
    {user?.role === 'sales' && <SalesDashboardSummary leads={leads} />}
    <FollowUpList leads={todayFollowUps} />
    <Card asChild><section className="workspace-panel">
      <PanelHeading
        eyebrow="CUSTOMER ENQUIRIES"
        title="Leads"
        description="Track each enquiry, record notes and plan the next follow-up."
      />
      {leads.length
        ? <div className="lead-list">{leads.map((lead) => <LeadCard key={lead._id} lead={lead} />)}</div>
        : <EmptyState title="No enquiries yet" description="New customer enquiries will show up here." />}
    </section></Card>
  </div>
}
