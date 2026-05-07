// src/components/ui/index.tsx
'use client'
import React from 'react'

// ── Page wrapper ──────────────────────────────────────────────────
export function Page({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: '20px 16px', maxWidth: '100%' }} className="pd-page">
      <style>{`
        @media (min-width: 640px) { .pd-page { padding: 28px 24px !important; } }
        @media (min-width: 1024px) { .pd-page { padding: 32px 32px !important; } }
      `}</style>
      {children}
    </div>
  )
}

// ── Page header ───────────────────────────────────────────────────
export function PageHeader({
  title, subtitle, action
}: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start',
      justifyContent: 'space-between', gap: '12px',
      marginBottom: '20px', flexWrap: 'wrap',
    }}>
      <div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--navy)', marginBottom: subtitle ? '3px' : 0 }}>
          {title}
        </h1>
        {subtitle && <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>{subtitle}</p>}
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────
export function Card({
  children, style, onClick, hover
}: {
  children: React.ReactNode
  style?: React.CSSProperties
  onClick?: () => void
  hover?: boolean
}) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => hover && setHovered(true)}
      onMouseLeave={() => hover && setHovered(false)}
      style={{
        background: 'var(--surface)',
        border: `1px solid ${hovered ? 'var(--navy-border)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-lg)',
        boxShadow: hovered ? 'var(--shadow-md)' : 'var(--shadow-sm)',
        transition: 'all 0.15s ease',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// ── Metric card ───────────────────────────────────────────────────
export function MetricCard({
  label, value, sub, accent
}: { label: string; value: string | number; sub?: string; accent?: boolean }) {
  return (
    <Card style={{ padding: '18px 20px' }}>
      <div style={{
        fontSize: '10px', fontWeight: 600,
        color: 'var(--text-3)',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        marginBottom: '10px',
      }}>
        {label}
      </div>
      <div style={{
        fontSize: '30px', fontWeight: 700,
        color: accent ? 'var(--navy)' : 'var(--text-1)',
        lineHeight: 1, marginBottom: '4px',
      }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{sub}</div>
      )}
    </Card>
  )
}

// ── Status badge ──────────────────────────────────────────────────
const STATUS: Record<string, { bg: string; color: string; label: string }> = {
  PENDING:              { bg: 'var(--surface-3)',  color: 'var(--text-3)',   label: 'Pending' },
  FILTER_IN_PROGRESS:   { bg: 'var(--blue-bg)',    color: 'var(--blue-text)',label: 'Filtering' },
  LOW_BUDGET:           { bg: 'var(--red-bg)',     color: 'var(--red-text)', label: 'Low Budget' },
  OUTREACH_SENT:        { bg: 'var(--blue-bg)',    color: 'var(--blue-text)',label: 'Outreach Sent' },
  AI_RESPONDED:         { bg: 'var(--navy-pale)',  color: 'var(--navy)',     label: 'AI Active' },
  HOT:                  { bg: '#FEF3C7',           color: '#92400E',         label: '🔥 HOT' },
  INSPECTION_REQUESTED: { bg: 'var(--amber-bg)',   color: 'var(--amber-text)', label: 'Viewing Req.' },
  BOOKED:               { bg: 'var(--green-bg)',   color: 'var(--green-text)', label: 'Booked ✓' },
  NURTURE:              { bg: 'var(--blue-bg)',    color: 'var(--blue-text)',label: 'Nurture' },
  INACTIVE:             { bg: 'var(--surface-3)',  color: 'var(--text-4)',   label: 'Inactive' },
  HUMAN_REQUIRED:       { bg: 'var(--red-bg)',     color: 'var(--red-text)', label: 'Human Req.' },
  OPTED_OUT:            { bg: 'var(--surface-3)',  color: 'var(--text-4)',   label: 'Opted Out' },
  PENDING_INSP:         { bg: 'var(--amber-bg)',   color: 'var(--amber-text)', label: 'Pending' },
  CONFIRMED:            { bg: 'var(--green-bg)',   color: 'var(--green-text)', label: 'Confirmed ✓' },
  DECLINED:             { bg: 'var(--red-bg)',     color: 'var(--red-text)', label: 'Declined' },
}

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] || STATUS['PENDING']
  return (
    <span style={{
      display: 'inline-block', background: s.bg, color: s.color,
      padding: '3px 10px', borderRadius: '99px',
      fontSize: '11px', fontWeight: 600, whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  )
}

// ── Score bar ─────────────────────────────────────────────────────
export function ScoreBar({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const color = pct >= 70 ? 'var(--navy)' : pct >= 40 ? '#3B82F6' : 'var(--border-2)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{
        flex: 1, height: '5px', background: 'var(--surface-3)',
        borderRadius: '3px', overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`, height: '100%', background: color,
          borderRadius: '3px', transition: 'width 0.3s ease',
        }} />
      </div>
      <span style={{ fontSize: '11px', color: 'var(--text-3)', minWidth: '26px', textAlign: 'right' }}>
        {pct}
      </span>
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────────
export function Button({
  children, onClick, variant = 'primary', size = 'md', disabled, fullWidth
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md'
  disabled?: boolean
  fullWidth?: boolean
}) {
  const [hov, setHov] = React.useState(false)
  const v = {
    primary:   { bg: hov ? 'var(--navy-mid)' : 'var(--navy)', color: '#fff', border: 'none' },
    secondary: { bg: hov ? 'var(--surface-2)' : 'var(--surface)', color: 'var(--text-2)', border: '1px solid var(--border-2)' },
    danger:    { bg: hov ? '#FCA5A5' : 'var(--red-bg)', color: 'var(--red-text)', border: '1px solid #FCA5A5' },
    ghost:     { bg: hov ? 'var(--navy-pale)' : 'transparent', color: 'var(--navy)', border: '1px solid var(--navy-border)' },
  }[variant]
  const s = { sm: { padding: '6px 14px', fontSize: '12px' }, md: { padding: '9px 20px', fontSize: '13px' } }[size]
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        ...v, ...s,
        borderRadius: 'var(--radius)',
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all 0.15s ease',
        width: fullWidth ? '100%' : 'auto',
        fontFamily: 'var(--font)',
      }}
    >
      {children}
    </button>
  )
}

// ── Budget label ──────────────────────────────────────────────────
export function budgetLabel(v: string | null): string {
  return ({ under_100m: 'Under ₦100M', '100m_300m': '₦100M – ₦300M', '300m_600m': '₦300M – ₦600M', '600m_plus': '₦600M+' })[v || ''] || v || '—'
}

// ── Empty state ───────────────────────────────────────────────────
export function EmptyState({ message }: { message: string }) {
  return (
    <Card style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: '32px', marginBottom: '10px', opacity: 0.2 }}>◇</div>
      <p style={{ color: 'var(--text-3)', fontSize: '14px' }}>{message}</p>
    </Card>
  )
}

// ── Loading ───────────────────────────────────────────────────────
export function Loading() {
  return (
    <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-3)', fontSize: '14px' }}>
      Loading...
    </div>
  )
}

// ── Divider ───────────────────────────────────────────────────────
export function Divider() {
  return <div style={{ height: '1px', background: 'var(--border)', margin: '0' }} />
}

// ── Section label ─────────────────────────────────────────────────
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: '10px', fontWeight: 700,
      color: 'var(--text-3)',
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      marginBottom: '8px',
    }}>
      {children}
    </div>
  )
}

// ── Filter tabs ───────────────────────────────────────────────────
export function FilterTabs({
  options, value, onChange
}: { options: { label: string; value: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{
      display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px',
    }}>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          style={{
            padding: '6px 14px',
            borderRadius: '99px',
            fontSize: '12px', fontWeight: 500,
            cursor: 'pointer',
            fontFamily: 'var(--font)',
            transition: 'all 0.15s',
            background: value === opt.value ? 'var(--navy)' : 'var(--surface)',
            color: value === opt.value ? '#fff' : 'var(--text-2)',
            border: value === opt.value ? '1px solid var(--navy)' : '1px solid var(--border-2)',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
