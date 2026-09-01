'use client'
// src/app/leads/[id]/page.tsx
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getLead, getMessages, pauseLead } from '@/lib/api'
import { Page, Card, StatusBadge, ScoreBar, budgetLabel, Button, Divider, SectionLabel, Loading } from '@/components/ui'

export default function LeadDetailPage() {
  const { id }    = useParams<{ id: string }>()
  const router    = useRouter()
  const [lead,    setLead]    = useState<any>(null)
  const [messages,setMessages]= useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [pausing, setPausing] = useState(false)

  useEffect(() => {
    Promise.all([getLead(id), getMessages(id)])
      .then(([l, m]) => { setLead(l); setMessages(m.messages || []) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  const handlePause = async () => {
    if (!lead) return
    setPausing(true)
    try {
      await pauseLead(id, !lead.ai_paused)
      setLead({ ...lead, ai_paused: !lead.ai_paused })
    } finally { setPausing(false) }
  }

  const fmt = (ts: string) => {
    if (!ts) return ''
    try { return new Date(ts).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) }
    catch { return ts }
  }

  if (loading) return <Loading />
  if (!lead)   return <Page><p style={{ color: 'var(--text-3)' }}>Lead not found.</p></Page>

  const qual = lead.qualification_data || {}

  return (
    <Page>
      {/* Back button */}
      <button
        onClick={() => router.push('/leads')}
        style={{
          background: 'none', color: 'var(--text-3)', fontSize: '13px',
          cursor: 'pointer', marginBottom: '16px', border: 'none', padding: 0,
          fontFamily: 'var(--font)',
        }}
      >
        ← Back to leads
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}>
            {lead.name || 'Unknown Buyer'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>{lead.phone_display}</span>
            <StatusBadge status={lead.status} />
            {lead.ai_paused && (
              <span style={{ fontSize: '11px', background: 'var(--red-bg)', color: 'var(--red-text)', padding: '2px 8px', borderRadius: '99px', fontWeight: 600 }}>AI Paused</span>
            )}
          </div>
        </div>
        <Button
          variant={lead.ai_paused ? 'primary' : 'secondary'}
          size="sm"
          onClick={handlePause}
          disabled={pausing}
        >
          {lead.ai_paused ? 'Resume AI' : 'Pause AI'}
        </Button>
      </div>

      {/* Two-column layout — stacked on mobile */}
      <div className="detail-grid">
        <style>{`
          .detail-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 16px;
          }
          @media (min-width: 900px) {
            .detail-grid {
              grid-template-columns: 280px 1fr;
              align-items: start;
            }
          }
        `}</style>

        {/* ── Left: Profile ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Score */}
          <Card style={{ padding: '16px' }}>
            <SectionLabel>Interest Score</SectionLabel>
            <ScoreBar score={lead.interest_score || 0} />
          </Card>

          {/* Qualification */}
          {qual.budget && (
            <Card style={{ padding: '16px' }}>
              <SectionLabel>Qualification</SectionLabel>
              {[
                ['Budget', budgetLabel(qual.budget)],
                ['Property', qual.property_type || '—'],
                ['Location', qual.location || '—'],
                ['Timeline', (qual.timeline || '—').replace(/_/g, ' ')],
                ['HOT Lead', qual.is_hot ? '✓ Yes' : 'No'],
              ].map(([k, v]) => (
                <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-3)' }}>{k as string}</span>
                  <span style={{ color: k === 'HOT Lead' && v === '✓ Yes' ? 'var(--navy)' : 'var(--text-1)', fontWeight: k === 'HOT Lead' && v === '✓ Yes' ? 600 : 400 }}>{v as string}</span>
                </div>
              ))}
            </Card>
          )}

          {/* Details */}
          <Card style={{ padding: '16px' }}>
            <SectionLabel>Details</SectionLabel>
            {[
              ['State',     (lead.conversation_state || '—').replace(/_/g, ' ')],
              ['Messages',  String(lead.message_count || 0)],
              ['Objection', lead.objection_type || 'None'],
              ['Source',    lead.source || 'Direct'],
              ['Since',     fmt(lead.created_at)],
            ].map(([k, v]) => (
              <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-3)' }}>{k as string}</span>
                <span style={{ color: 'var(--text-1)' }}>{v as string}</span>
              </div>
            ))}
          </Card>

          {/* Pain point */}
          {lead.pain_point && (
            <Card style={{ padding: '16px' }}>
              <SectionLabel>Pain Point</SectionLabel>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6 }}>{lead.pain_point}</p>
            </Card>
          )}

          {/* AI Summary */}
          {lead.conversation_summary && (
            <Card style={{ padding: '16px' }}>
              <SectionLabel>AI Summary</SectionLabel>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6 }}>{lead.conversation_summary}</p>
            </Card>
          )}
        </div>

        {/* ── Right: Conversation ── */}
        <Card style={{ display: 'flex', flexDirection: 'column', height: '70vh', minHeight: '400px' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: '14px' }}>Conversation</span>
            <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>{messages.length} messages</span>
          </div>

          <div style={{ flex: 1, overflow: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: '13px', marginTop: '40px' }}>No messages yet</div>
            ) : messages.map(msg => {
              const isUser   = msg.sender === 'USER'
              const isSystem = msg.sender === 'SYSTEM'
              const isAgent  = msg.sender === 'AGENT'

              if (isSystem) return (
                <div key={msg.id} style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-3)', background: 'var(--surface-2)', padding: '3px 12px', borderRadius: '99px' }}>
                    {msg.content}
                  </span>
                </div>
              )

              return (
                <div key={msg.id} style={{ display: 'flex', flexDirection: isUser ? 'row' : 'row-reverse', gap: '7px', alignItems: 'flex-end' }}>
                  {/* Avatar */}
                  <div style={{
                    width: '26px', height: '26px', borderRadius: '50%',
                    background: isUser ? 'var(--surface-3)' : isAgent ? 'var(--green, #1a7f4e)' : 'var(--navy)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '10px', fontWeight: 700, flexShrink: 0,
                    color: isUser ? 'var(--text-2)' : '#fff',
                  }}>
                    {isUser ? 'U' : isAgent ? 'H' : 'AI'}
                  </div>

                  <div style={{ maxWidth: '75%' }}>
                    {isAgent && (
                      <div style={{ fontSize: '10px', color: 'var(--green, #1a7f4e)', fontWeight: 600, marginBottom: '2px', textAlign: 'right' }}>
                        Sent manually
                      </div>
                    )}
                    <div style={{
                      background: isUser ? 'var(--surface-2)' : isAgent ? 'var(--green-bg, #e6f4ec)' : 'var(--navy-pale)',
                      border: `1px solid ${isUser ? 'var(--border)' : isAgent ? 'var(--green-border, #b8dfc9)' : 'var(--navy-border)'}`,
                      borderRadius: isUser ? '12px 12px 12px 2px' : '12px 12px 2px 12px',
                      padding: '9px 13px',
                      fontSize: '13px',
                      color: 'var(--text-1)',
                      lineHeight: 1.55,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}>
                      {msg.content}
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--text-4)', marginTop: '3px', textAlign: isUser ? 'left' : 'right' }}>
                      {fmt(msg.timestamp)}
                      {msg.latency_ms && !isUser && !isAgent && ` · ${msg.latency_ms}ms`}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </Page>
  )
}
