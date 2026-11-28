import type { ReactNode } from 'react'
import { CalendarClock, type LucideIcon } from 'lucide-react'
import type { Lead } from '../../domain/entities'
import { Card } from './ui/card'
import { Badge } from './ui/badge'
import { Separator } from './ui/separator'

type PanelHeadingProps = {
  title: string
  description?: string
  eyebrow?: string
  action?: ReactNode
}

type PageHeadingProps = {
  eyebrow: string
  title: ReactNode
  description?: string
  action?: ReactNode
}

export function PageHeading({ eyebrow, title, description, action }: PageHeadingProps) {
  return <header className="workspace-heading page-heading">
    <div>
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
    {action}
  </header>
}

export function PanelHeading({ title, description, eyebrow, action }: PanelHeadingProps) {
  return <>
    <div className="panel-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
    <Separator className="panel-separator" />
  </>
}

type MetricCardProps = {
  label: string
  value: string | number
  helper: string
  icon: LucideIcon
}

export function MetricCard({ label, value, helper, icon: Icon }: MetricCardProps) {
  return <Card className="metric-card">
    <div className="metric-card-top">
      <span>{label}</span>
      <Icon aria-hidden="true" size={18} />
    </div>
    <strong>{value}</strong>
    <small>{helper}</small>
  </Card>
}

type StatusBadgeProps = { value: string }

export function StatusBadge({ value }: StatusBadgeProps) {
  return <Badge variant="secondary" className={`status status-${value.toLowerCase()}`}>{value}</Badge>
}

type EmptyStateProps = {
  title: string
  description?: string
  icon?: ReactNode
  children?: ReactNode
}

export function EmptyState({ title, description, icon, children }: EmptyStateProps) {
  return <div className="empty-state">
    {icon}
    <h3>{title}</h3>
    {description && <p>{description}</p>}
    {children}
  </div>
}

export function FollowUpList({ leads }: { leads: Lead[] }) {
  return <section className="followups" aria-labelledby="followups-title">
    <div className="followups-heading">
      <div className="followups-icon"><CalendarClock aria-hidden="true" size={18} /></div>
      <div>
        <h2 id="followups-title">Today’s follow-ups</h2>
        <p>Keep the conversation moving with these customers.</p>
      </div>
      <span className="followups-count">{leads.length}</span>
    </div>
    {leads.length
      ? <ul className="followup-list">{leads.map((lead) =>
        <li key={lead._id}>
          <div><b>{lead.name}</b><span>{lead.product || 'Bulk order'}</span></div>
          <a href={`tel:${lead.phone}`}>{lead.phone}</a>
        </li>)}
      </ul>
      : <p className="followups-empty">No follow-ups scheduled for today.</p>}
  </section>
}
