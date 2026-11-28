import { useEffect } from 'react'
import { Navigate, NavLink, useParams } from 'react-router-dom'
import { useStore } from '../hooks/useStore'
import {
  DashboardOverview,
  LeadManagement,
  OrderManagement,
  ProductManagement,
  StaffAccountForm,
} from '../components/AdminSections'
import { PageHeading } from '../components/WorkspaceUI'

const adminTabs = ['overview', 'products', 'orders', 'leads', 'staff'] as const
type AdminTab = typeof adminTabs[number]

const tabLabels: Record<AdminTab, string> = {
  overview: 'Overview',
  products: 'Products',
  orders: 'Orders',
  leads: 'Leads',
  staff: 'Staff accounts',
}

export default function AdminPage() {
  const store = useStore()
  const { user, refreshOrders, refreshLeads, refreshDashboard } = store
  const { tab: requestedTab } = useParams()
  const isAdmin = user?.role === 'admin'
  const tab = requestedTab || (isAdmin ? 'overview' : 'leads')

  useEffect(() => {
    if (!user || user.role === 'customer') return

    if (tab === 'overview' && isAdmin) {
      void Promise.all([
        refreshOrders(),
        refreshLeads(),
        refreshDashboard(),
      ])
    }
    if (tab === 'orders' && isAdmin) void refreshOrders()
    if (tab === 'leads') void refreshLeads()
  }, [tab, isAdmin, user, refreshOrders, refreshLeads, refreshDashboard])

  if (!store.authReady) return <main className="workspace"><p className="muted">Checking your account…</p></main>
  if (!user) return <Navigate to="/" replace />
  if (user.role === 'customer') return <Navigate to="/" replace />
  if (user.role === 'sales' && !requestedTab) return <Navigate to="/admin/leads" replace />
  if (user.role === 'sales' && tab !== 'leads') return <Navigate to="/admin/leads" replace />
  if (!adminTabs.includes(tab as AdminTab)) return <Navigate to="/admin" replace />

  const visibleTabs = isAdmin ? adminTabs : ['leads'] as const
  const firstName = user.name.split(' ')[0]
  const heading = !isAdmin
    ? { eyebrow: 'SALES WORKSPACE', title: <>Your <em>pipeline.</em></> }
    : tab === 'overview'
    ? { eyebrow: 'YOUR BUSINESS AT A GLANCE', title: <>Good morning, <em>{firstName}.</em></> }
    : tab === 'products'
      ? { eyebrow: 'CATALOGUE MANAGEMENT', title: <>Your <em>products.</em></> }
      : tab === 'orders'
        ? { eyebrow: 'CUSTOMER PURCHASES', title: <>Recent <em>orders.</em></> }
        : tab === 'staff'
          ? { eyebrow: 'WORKSPACE ACCESS', title: <>Your <em>team.</em></> }
          : { eyebrow: 'YOUR CUSTOMER NOTEBOOK', title: <>Your <em>leads.</em></> }

  return <main className="workspace admin-workspace">
    <PageHeading
      eyebrow={heading.eyebrow}
      title={heading.title}
      action={<span className="workspace-role">{isAdmin ? 'Administrator' : 'Sales Executive'}</span>}
    />

    <nav className="admin-tabs" aria-label="Workspace sections">
      {visibleTabs.map((item) => {
        const href = `/admin/${item}`
        return <NavLink
          key={item}
          to={href}
          end
          className={({ isActive }) => isActive || (!requestedTab && item === 'overview') ? 'tab-active' : ''}
        >{tabLabels[item]}</NavLink>
      })}
    </nav>

    {tab === 'overview' && isAdmin && <DashboardOverview />}
    {tab === 'products' && isAdmin && <ProductManagement />}
    {tab === 'orders' && isAdmin && <OrderManagement />}
    {tab === 'leads' && <LeadManagement />}
    {tab === 'staff' && isAdmin && <StaffAccountForm />}
  </main>
}
