'use client'
// src/app/inspections/page.tsx
import { useEffect, useState } from 'react'
import { getInspections, confirmInspection, declineInspection } from '@/lib/api'
import { Page, PageHeader, Card, StatusBadge, budgetLabel, Button, Divider, SectionLabel, Loading, EmptyState, FilterTabs } from '@/components/ui'

const TABS = [
  { label: 'All',        value: 'All'       },
  { label: 'Pending',    value: 'PENDING'   },
  { label: 'Confirmed',  value: 'CONFIRMED' },
  { label: 'Declined',   value: 'DECLINED'  },
]

export default function InspectionsPage() {
  const [items,   setItems]   = useState<any[]>([])
  const [total,   setTotal]   = useState(0)
  const [pending, setPending] = useState(0)
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('All')
  const [confirming, setConfirming] = useState<string | null>(null)
  const [dateInputs, setDateInputs] = useState<Record<string, string>>({})

  const load = () => {
    setLoading(true)
    getInspections(tab === 'All' ? undefined : tab)
      .then(d => { setItems(d.inspections || []); setTotal(d.total || 0); setPending(d.pending || 0) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(load, [tab])

  const handleConfirm = async (id: string) => {
    setConfirming(id)
    try { await confirmInspection(id, dateInputs[id] || ''); load() }
    finally { setConfirming(null) }
  }

  const handleDecline = async (id: string) => {
    if (!confirm('Decline this request? The buyer will be notified.')) return
    await declineInspection(id)
    load()
  }

  const fmt = (ts: string) => {
    if (!ts) return '—'
    try { return new Date(ts).toLocaleString('en-NG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) }
    catch { return ts }
  }

  return (
    <Page>
      <PageHeader
        title="Inspections"
        subtitle={`${pending} pending · ${total} total`}
      />

      <FilterTabs options={TABS} value={tab} onChange={setTab} />

      {loading ? <Loading /> : items.length === 0 ? (
        <EmptyState message="No inspection requests found" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {items.map(insp => (
            <Card key={insp.id}>
              <div style={{ padding: '16px' }}>

                {/* Buyer header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                  <div style={{
                    width: '42px', height: '42px', flexShrink: 0,
                    borderRadius: '50%',
                    background: 'var(--navy-pale)',
                    border: '1.5px solid var(--navy-border)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '17px', fontWeight: 700, color: 'var(--navy)',
                  }}>
                    {(insp.buyer_name || 'U')[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '15px' }}>{insp.buyer_name || 'Unknown'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>
                      +{insp.buyer_phone} · {budgetLabel(insp.buyer_budget)}
                    </div>
                  </div>
                  <StatusBadge status={insp.status === 'PENDING' ? 'PENDING_INSP' : insp.status} />
                </div>

                <Divider />

                {/* Details — 2 col on mobile too since content is compact */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '14px 0' }}>
                  <div>
                    <SectionLabel>Property</SectionLabel>
                    <div style={{ fontSize: '13px', fontWeight: 500 }}>{insp.property_name}</div>
                  </div>
                  <div>
                    <SectionLabel>Preferred Time</SectionLabel>
                    <div style={{ fontSize: '13px' }}>{insp.preferred_date_text}</div>
                  </div>
                  <div>
                    <SectionLabel>Confirmed Time</SectionLabel>
                    <div style={{ fontSize: '13px' }}>{insp.confirmed_datetime ? fmt(insp.confirmed_datetime) : '—'}</div>
                  </div>
                  <div>
                    <SectionLabel>Received</SectionLabel>
                    <div style={{ fontSize: '13px' }}>{fmt(insp.created_at)}</div>
                  </div>
                </div>

                {/* Confirm actions — PENDING only */}
                {insp.status === 'PENDING' && (
                  <>
                    <Divider />
                    <div style={{ marginTop: '14px' }}>
                      <SectionLabel>Confirm datetime (optional)</SectionLabel>
                      <input
                        placeholder="e.g. Saturday 12 April at 10:00 AM"
                        value={dateInputs[insp.id] || ''}
                        onChange={e => setDateInputs(p => ({ ...p, [insp.id]: e.target.value }))}
                        style={{ marginBottom: '10px', fontSize: '13px' }}
                      />
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleConfirm(insp.id)}
                          disabled={confirming === insp.id}
                        >
                          {confirming === insp.id ? 'Confirming...' : 'Confirm Viewing'}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDecline(insp.id)}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  </>
                )}

                {/* Team notes */}
                {insp.team_notes && (
                  <div style={{ marginTop: '10px', padding: '9px 12px', background: 'var(--surface-2)', borderRadius: 'var(--radius)', fontSize: '12px', color: 'var(--text-2)' }}>
                    Note: {insp.team_notes}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  )
}
