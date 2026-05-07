'use client'
// src/app/leads/page.tsx
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getLeads } from '@/lib/api'
import { Page, PageHeader, Card, StatusBadge, ScoreBar, budgetLabel, Loading, EmptyState, FilterTabs, Divider } from '@/components/ui'

const FILTERS = [
  { label: 'All',         value: 'All' },
  { label: '🔥 HOT',      value: 'HOT' },
  { label: 'Viewing Req', value: 'INSPECTION_REQUESTED' },
  { label: 'AI Active',   value: 'AI_RESPONDED' },
  { label: 'Booked',      value: 'BOOKED' },
  { label: 'Low Budget',  value: 'LOW_BUDGET' },
]

export default function LeadsPage() {
  const router = useRouter()
  const [leads,   setLeads]   = useState<any[]>([])
  const [total,   setTotal]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('All')
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    setLoading(true)
    getLeads(filter === 'All' ? undefined : filter)
      .then(d => { setLeads(d.leads || []); setTotal(d.total || 0) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [filter])

  const visible = leads.filter(l => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (l.name || '').toLowerCase().includes(q) || (l.phone_display || '').includes(q)
  })

  const fmt = (ts: string) => {
    if (!ts) return ''
    try { return new Date(ts).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }) }
    catch { return '' }
  }

  return (
    <Page>
      <PageHeader
        title="Leads"
        subtitle={`${total} total contacts`}
      />

      {/* Search */}
      <input
        placeholder="Search by name..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: '14px' }}
      />

      {/* Filter tabs */}
      <FilterTabs options={FILTERS} value={filter} onChange={setFilter} />

      {loading ? <Loading /> : visible.length === 0 ? (
        <EmptyState message="No leads found" />
      ) : (
        <>
          {/* Desktop table view */}
          <div className="leads-table">
            <style>{`
              .leads-table { display: none; }
              .leads-cards { display: flex; flex-direction: column; gap: 10px; }
              @media (min-width: 768px) {
                .leads-table { display: block; }
                .leads-cards { display: none; }
              }
            `}</style>
            <Card>
              {/* Header row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1.2fr 1.2fr 1.2fr 1fr 32px',
                padding: '10px 16px',
                borderBottom: '1px solid var(--border)',
                gap: '12px',
              }}>
                {['Lead', 'Status', 'Budget', 'State', 'Score', ''].map(h => (
                  <div key={h} style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    {h}
                  </div>
                ))}
              </div>

              {visible.map((lead, i) => (
                <div key={lead.id}>
                  {i > 0 && <Divider />}
                  <div
                    onClick={() => router.push(`/leads/${lead.id}`)}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1.2fr 1.2fr 1.2fr 1fr 32px',
                      padding: '13px 16px',
                      gap: '12px',
                      cursor: 'pointer',
                      alignItems: 'center',
                      transition: 'background 0.1s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>
                        {lead.name || 'Unknown'}
                        {lead.ai_paused && (
                          <span style={{ marginLeft: '6px', fontSize: '10px', background: 'var(--red-bg)', color: 'var(--red-text)', padding: '1px 6px', borderRadius: '99px' }}>Paused</span>
                        )}
                      </div>
                      <div style={{ color: 'var(--text-3)', fontSize: '11px' }}>
                        {lead.phone_display} · {lead.message_count || 0} msgs
                      </div>
                    </div>
                    <div><StatusBadge status={lead.status} /></div>
                    <div style={{ fontSize: '13px', color: 'var(--text-2)' }}>{budgetLabel(lead.budget_range)}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-3)' }}>{(lead.conversation_state || '—').replace(/_/g, ' ')}</div>
                    <div><ScoreBar score={lead.interest_score || 0} /></div>
                    <div style={{ color: 'var(--navy)', fontSize: '14px' }}>→</div>
                  </div>
                </div>
              ))}
            </Card>
          </div>

          {/* Mobile card view */}
          <div className="leads-cards">
            {visible.map(lead => (
              <Card key={lead.id} hover onClick={() => router.push(`/leads/${lead.id}`)}>
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: 'var(--navy-pale)',
                        border: '1.5px solid var(--navy-border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '14px', fontWeight: 700, color: 'var(--navy)',
                        flexShrink: 0,
                      }}>
                        {(lead.name || 'U')[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '15px' }}>{lead.name || 'Unknown'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>{lead.phone_display}</div>
                      </div>
                    </div>
                    <StatusBadge status={lead.status} />
                  </div>

                  <Divider />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>Budget</div>
                      <div style={{ fontSize: '13px', fontWeight: 500 }}>{budgetLabel(lead.budget_range)}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10px', color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>Messages</div>
                      <div style={{ fontSize: '13px', fontWeight: 500 }}>{lead.message_count || 0}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '10px', color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Interest Score</div>
                    <ScoreBar score={lead.interest_score || 0} />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </Page>
  )
}
