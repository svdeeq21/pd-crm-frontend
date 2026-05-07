'use client'
// src/app/properties/page.tsx
import { useEffect, useState } from 'react'
import { getProperties, deactivateProperty } from '@/lib/api'
import { Page, PageHeader, Card, Button, Divider, SectionLabel, Loading, EmptyState } from '@/components/ui'

const CAT: Record<string, string> = {
  residential_luxury:  'Residential — Luxury',
  residential_premium: 'Residential — Premium',
  commercial:          'Commercial',
  land:                'Land',
  land_commercial:     'Land / Commercial',
}

export default function PropertiesPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showSold, setShowSold] = useState(false)

  const load = () => {
    setLoading(true)
    getProperties()
      .then(d => setEntries(d.entries || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Mark "${name}" as sold/unavailable? The AI will stop presenting this property.`)) return
    await deactivateProperty(id)
    load()
  }

  const visible = entries.filter(e => showSold ? true : e.is_active)
  const active  = entries.filter(e => e.is_active).length
  const sold    = entries.filter(e => !e.is_active).length

  return (
    <Page>
      <PageHeader
        title="Properties"
        subtitle={`${active} active · ${sold} sold/inactive`}
        action={
          <label style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '13px', color: 'var(--text-2)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showSold}
              onChange={e => setShowSold(e.target.checked)}
              style={{ width: 'auto', accentColor: 'var(--navy)' }}
            />
            Show sold
          </label>
        }
      />

      {loading ? <Loading /> : visible.length === 0 ? (
        <EmptyState message="No properties in knowledge base. Run the ingest script to load listings." />
      ) : (
        <>
          <div className="prop-grid">
            <style>{`
              .prop-grid {
                display: grid;
                grid-template-columns: 1fr;
                gap: 14px;
              }
              @media (min-width: 480px)  { .prop-grid { grid-template-columns: repeat(2, 1fr); } }
              @media (min-width: 900px)  { .prop-grid { grid-template-columns: repeat(3, 1fr); } }
              @media (min-width: 1200px) { .prop-grid { grid-template-columns: repeat(4, 1fr); } }
            `}</style>

            {visible.map(entry => {
              const pd      = entry.property_data || {}
              const inactive = !entry.is_active
              return (
                <Card key={entry.id} style={{ opacity: inactive ? 0.6 : 1, overflow: 'hidden' }}>
                  {/* Image */}
                  {entry.image_urls?.[0] ? (
                    <div style={{
                      height: '150px',
                      background: `url(${entry.image_urls[0]}) center/cover no-repeat`,
                      position: 'relative',
                      borderBottom: '1px solid var(--border)',
                    }}>
                      <div style={{
                        position: 'absolute', bottom: '8px', left: '10px',
                        background: 'rgba(11,27,61,0.85)',
                        fontSize: '9px', fontWeight: 700, color: '#fff',
                        padding: '3px 8px', borderRadius: '4px',
                        letterSpacing: '0.08em', textTransform: 'uppercase',
                      }}>
                        {CAT[entry.category] || entry.category}
                      </div>
                      {inactive && (
                        <div style={{
                          position: 'absolute', top: '8px', right: '10px',
                          background: 'var(--red-bg)', color: 'var(--red-text)',
                          fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '4px',
                        }}>
                          SOLD
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{
                      height: '6px',
                      background: 'var(--navy)',
                    }} />
                  )}

                  <div style={{ padding: '14px' }}>
                    {!entry.image_urls?.[0] && (
                      <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--navy)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
                        {CAT[entry.category] || entry.category}
                      </div>
                    )}

                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-1)', marginBottom: '3px', lineHeight: 1.3 }}>
                      {pd.name || entry.document_name}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '12px' }}>
                      {pd.location || '—'}
                    </div>

                    <Divider />

                    <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--navy)' }}>
                          {pd.price || '—'}
                        </div>
                        {pd.price_instalment && (
                          <div style={{ fontSize: '10px', color: 'var(--text-3)', marginTop: '1px' }}>
                            {pd.price_instalment} instalment
                          </div>
                        )}
                      </div>
                      {entry.is_active && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDeactivate(entry.id, pd.name || entry.document_name)}
                        >
                          Mark Sold
                        </Button>
                      )}
                    </div>

                    {/* Features */}
                    {pd.features?.length > 0 && (
                      <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {pd.features.slice(0, 3).map((f: string) => (
                          <span key={f} style={{ fontSize: '10px', background: 'var(--surface-2)', color: 'var(--text-3)', padding: '2px 7px', borderRadius: '4px' }}>
                            {f}
                          </span>
                        ))}
                        {pd.features.length > 3 && (
                          <span style={{ fontSize: '10px', color: 'var(--text-4)', padding: '2px 4px' }}>
                            +{pd.features.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Media badges */}
                    <div style={{ marginTop: '8px', display: 'flex', gap: '6px' }}>
                      {entry.image_urls?.length > 0 && (
                        <span style={{ fontSize: '10px', color: 'var(--text-3)' }}>
                          {entry.image_urls.length} photo{entry.image_urls.length > 1 ? 's' : ''}
                        </span>
                      )}
                      {entry.video_url && (
                        <span style={{ fontSize: '10px', color: 'var(--navy)', fontWeight: 500 }}>Video ✓</span>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          <div style={{ marginTop: '20px', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '12px', color: 'var(--text-3)' }}>
            To add new properties, run the ingest script in the kb_ingest/ folder.
          </div>
        </>
      )}
    </Page>
  )
}
