import { useEffect } from 'react'
import { ArrowRight, CircleDollarSign, PackageCheck, ShoppingBag, Truck } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import { EmptyState, MetricCard, PageHeading, StatusBadge } from '../components/WorkspaceUI'
import { Card } from '../components/ui/card'

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`

export default function OrdersPage() {
  const store = useStore()
  const refreshOrders = store.refreshOrders
  useEffect(() => { if (store.user?.role === 'customer') void refreshOrders() }, [store.user, refreshOrders])
  if (!store.authReady) return <main className="workspace"><p className="muted">Checking your account…</p></main>
  if (!store.user) return <Navigate to="/" replace />
  if (store.user.role !== 'customer') return <Navigate to="/admin/leads" replace />
  const activeOrders = store.orders.filter((order) => ['Pending', 'Paid', 'Shipped'].includes(order.status))
  const deliveredOrders = store.orders.filter((order) => order.status === 'Delivered')
  const orderValue = store.orders
    .filter((order) => order.status !== 'Cancelled')
    .reduce((total, order) => total + order.total, 0)

  return <main className="workspace">
    <PageHeading eyebrow="YOUR LITTLE ORDER HISTORY" title={<>My <em>orders.</em></>} description="A record of the good things you’ve brought home." />
    <section className="stats-grid customer-stats" aria-label="Your order summary">
      <MetricCard label="Orders placed" value={store.orders.length} helper="Your complete order history" icon={ShoppingBag} />
      <MetricCard label="In progress" value={activeOrders.length} helper="Orders being prepared or delivered" icon={Truck} />
      <MetricCard label="Delivered" value={deliveredOrders.length} helper="Orders that reached your door" icon={PackageCheck} />
      <MetricCard label="Order value" value={money(orderValue)} helper="Excludes cancelled orders" icon={CircleDollarSign} />
    </section>
    {store.orders.length
      ? <div className="data-table customer-order-list">{store.orders.map((order) =>
        <Card asChild key={order._id}><article className="order-row customer-order">
          <span>#{order._id.slice(-7).toUpperCase()}</span>
          <span>{order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</span>
          <b>{money(order.total)}</b>
          <StatusBadge value={order.status} />
          <span>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
        </article></Card>)}
      </div>
      : <EmptyState
        icon={<ShoppingBag size={28} aria-hidden="true" />}
        title="Your table’s still waiting."
        description="When you order from our harvest, you’ll find it here."
      >
        <Link className="text-link" to="/">Explore the harvest <ArrowRight size={15} /></Link>
      </EmptyState>}
  </main>
}
