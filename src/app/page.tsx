'use client'
// src/app/page.tsx
import { useEffect, useState } from 'react'
import { getMetrics, getInspections } from '@/lib/api'
import { Page, PageHeader, MetricCard, Card, Divider, StatusBadge, budgetLabel, Loading } from '@/components/ui'
import Link from 'next/link'

export default function OverviewPage() {
  const [metrics, setMetrics]       = useState<any>(null)
  const [inspections, setInspections] = useState<any[]>([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    Promise.all([getMetrics(7), getInspections('PENDING')])
      .then(([m, i]) => { setMetrics(m); setInspections(i.inspections || []) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  const L = metrics?.leads || {}
  const I = metrics?.inspections || {}

  return (
    <Page>
      <PageHeader
        title="Overview"
        subtitle="Last 7 days · Praise Dynasty Real Estate"
      />

      {/* Accent line */}
      <div style={{
        height: '3px', width: '48px',
        background: 'var(--navy)',
        borderRadius: '2px',
        marginBottom: '24px',
      }} />

      {/* Metrics grid — 2 col on mobile, 3 on tablet, 6 on desktop */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '12px',
        marginBottom: '28px',
      }} className="metrics-grid">
        <style>{`
          @media (min-width: 640px)  { .metrics-grid { grid-template-columns: repeat(3, 1fr) !important; } }
          @media (min-width: 1200px) { .metrics-grid { grid-template-columns: repeat(6, 1fr) !important; } }
        `}</style>
        <MetricCard label="Inquiries"     value={L.total ?? 0}            sub="This week" />
        <MetricCard label="Filtered Out"  value={L.low_budget_exited ?? 0} sub={`${L.filter_rate_pct ?? 0}% rate`} />
        <MetricCard label="Qualified"     value={L.qualified ?? 0}         sub="Passed to team" />
        <MetricCard label="HOT Leads"     value={L.hot ?? 0}               sub="₦300M+ ready" accent />
        <MetricCard label="Inspections"   value={I.total ?? 0}             sub={`${I.pending ?? 0} pending`} />
        <MetricCard label="Confirmed"     value={I.confirmed ?? 0}         sub="Viewings locked" />
      </div>

      {/* Pending inspections */}
      {inspections.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--navy)' }}>
              Pending Inspections
            </h2>
            <Link href="/inspections" style={{ fontSize: '12px', color: 'var(--navy)', fontWeight: 500 }}>
              View all →
            </Link>
          </div>

          <Card>
            {inspections.slice(0, 5).map((insp, i) => (
              <div key={insp.id}>
                {i > 0 && <Divider />}
                <div style={{
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}>
                  {/* Avatar */}
                  <div style={{
                    width: '38px', height: '38px', flexShrink: 0,
                    borderRadius: '50%',
                    background: 'var(--navy-pale)',
                    border: '1.5px solid var(--navy-border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '15px', fontWeight: 700, color: 'var(--navy)',
                  }}>
                    {(insp.buyer_name || 'U')[0].toUpperCase()}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>
                      {insp.buyer_name || 'Unknown Buyer'}
                    </div>
                    <div style={{ color: 'var(--text-3)', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {insp.property_name}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--navy)', marginBottom: '4px' }}>
                      {budgetLabel(insp.buyer_budget)}
                    </div>
                    <Link href="/inspections" style={{
                      fontSize: '11px', color: 'var(--navy)',
                      background: 'var(--navy-pale)',
                      padding: '3px 10px', borderRadius: '99px',
                      fontWeight: 500,
                    }}>
                      Confirm
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      {inspections.length === 0 && !loading && (
        <Card style={{ padding: '40px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', color: 'var(--text-3)' }}>
            No pending inspection requests
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-4)', marginTop: '4px' }}>
            Qualified buyers requesting viewings will appear here
          </div>
        </Card>
      )}
    </Page>
  )
}
