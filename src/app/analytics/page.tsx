'use client'
// src/app/analytics/page.tsx
import { useEffect, useState } from 'react'
import { getMetrics } from '@/lib/api'
import { Page, PageHeader, Card, MetricCard, Loading, FilterTabs } from '@/components/ui'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const PERIODS = [
  { label: '7 days',  value: '7'  },
  { label: '14 days', value: '14' },
  { label: '30 days', value: '30' },
]

// Exact brand navy
const NAVY      = '#0B1B3D'
const NAVY_PALE = '#EEF2FA'
const NAVY_MID  = '#143064'
const MUTED     = '#6B7280'
const GREEN     = '#065F46'
const RED       = '#991B1B'
const AMBER     = '#92400E'
const BORDER    = '#E5E7EB'
const SURFACE2  = '#F3F4F6'

const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#fff', border: `1px solid ${BORDER}`, borderRadius: '8px', padding: '10px 14px', fontSize: '13px', boxShadow: '0 4px 6px rgba(0,0,0,0.07)' }}>
      <div style={{ color: MUTED, marginBottom: '3px' }}>{label}</div>
      <div style={{ color: NAVY, fontWeight: 700 }}>{payload[0].value}</div>
    </div>
  )
}

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [period,  setPeriod]  = useState('7')

  useEffect(() => {
    setLoading(true)
    getMetrics(Number(period))
      .then(setMetrics)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [period])

  const L = metrics?.leads        || {}
  const I = metrics?.inspections  || {}

  const funnelData = [
    { stage: 'Inquiries',   count: L.total             || 0 },
    { stage: 'Filtered',    count: L.low_budget_exited || 0 },
    { stage: 'Qualified',   count: L.qualified         || 0 },
    { stage: 'HOT',         count: L.hot               || 0 },
    { stage: 'Inspections', count: I.total             || 0 },
    { stage: 'Booked',      count: L.booked            || 0 },
  ]

  const pieData = L.total > 0 ? [
    { name: 'Below Budget', value: L.low_budget_exited || 0, color: RED    },
    { name: 'Qualified',    value: L.qualified         || 0, color: NAVY   },
    { name: 'In Filter',    value: Math.max(0, (L.total||0) - (L.low_budget_exited||0) - (L.qualified||0)), color: SURFACE2 },
  ].filter(d => d.value > 0) : []

  return (
    <Page>
      <PageHeader
        title="Analytics"
        subtitle="Performance overview"
        action={
          <FilterTabs
            options={PERIODS}
            value={period}
            onChange={setPeriod}
          />
        }
      />

      {loading ? <Loading /> : (
        <>
          {/* Metric cards — 2 col mobile, 3 tablet, 6 desktop */}
          <div className="analytics-metrics">
            <style>{`
              .analytics-metrics {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 12px;
                margin-bottom: 20px;
              }
              @media (min-width: 640px)  { .analytics-metrics { grid-template-columns: repeat(3, 1fr); } }
              @media (min-width: 1100px) { .analytics-metrics { grid-template-columns: repeat(6, 1fr); } }
            `}</style>
            <MetricCard label="Total"      value={L.total            ?? 0} />
            <MetricCard label="Filtered"   value={L.low_budget_exited?? 0} sub={`${L.filter_rate_pct ?? 0}%`} />
            <MetricCard label="Qualified"  value={L.qualified        ?? 0} sub={`${L.qualification_rate_pct ?? 0}%`} />
            <MetricCard label="HOT Leads"  value={L.hot              ?? 0} accent />
            <MetricCard label="Inspections"value={I.total            ?? 0} sub={`${I.pending ?? 0} pending`} />
            <MetricCard label="Booked"     value={L.booked           ?? 0} />
          </div>

          {/* Charts — stacked on mobile, side by side on desktop */}
          <div className="analytics-charts">
            <style>{`
              .analytics-charts {
                display: grid;
                grid-template-columns: 1fr;
                gap: 16px;
                margin-bottom: 16px;
              }
              @media (min-width: 768px) { .analytics-charts { grid-template-columns: 1fr 1fr; } }
            `}</style>

            {/* Funnel bar chart */}
            <Card style={{ padding: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--navy)', marginBottom: '16px' }}>
                Lead Funnel
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={funnelData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <XAxis dataKey="stage" tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: MUTED, fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {funnelData.map((entry, i) => (
                      <Cell key={i} fill={entry.stage === 'HOT' ? AMBER : entry.stage === 'Filtered' ? '#FCA5A5' : NAVY} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Quality pie chart */}
            <Card style={{ padding: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--navy)', marginBottom: '16px' }}>
                Lead Quality
              </div>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="45%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: '11px', color: MUTED }} iconType="circle" iconSize={8} />
                    <Tooltip content={<Tip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: MUTED, fontSize: '13px' }}>
                  No data for this period
                </div>
              )}
            </Card>
          </div>

          {/* Inspection summary */}
          <Card style={{ padding: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--navy)', marginBottom: '16px' }}>
              Inspection Summary
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {[
                { label: 'Total',     value: I.total    ?? 0, color: 'var(--text-1)' },
                { label: 'Pending',   value: I.pending  ?? 0, color: AMBER           },
                { label: 'Confirmed', value: I.confirmed?? 0, color: GREEN           },
              ].map(item => (
                <div key={item.label} style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius)', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: item.color, marginBottom: '4px' }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: '11px', color: MUTED, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </Page>
  )
}
