'use client'
// src/components/Shell.tsx
// Mobile-first: bottom tab bar on phones, sidebar on tablets/desktop

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { getHealth } from '@/lib/api'

const NAV = [
  { href: '/',            label: 'Overview',     icon: '⊞' },
  { href: '/leads',       label: 'Leads',        icon: '◉' },
  { href: '/inspections', label: 'Inspections',  icon: '◎' },
  { href: '/properties',  label: 'Properties',   icon: '▣' },
  { href: '/analytics',   label: 'Analytics',    icon: '⊿' },
]

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const [waStatus, setWaStatus] = useState<'online' | 'offline' | 'loading'>('loading')

  useEffect(() => {
    getHealth()
      .then(h => setWaStatus(h.wa === 'CONNECTED' ? 'online' : 'offline'))
      .catch(() => setWaStatus('offline'))
  }, [])

  return (
    <>
      <style>{`
        .pd-layout { display: flex; min-height: 100vh; }

        /* Sidebar — hidden on mobile */
        .pd-sidebar {
          width: 220px;
          background: var(--navy);
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          overflow: hidden;
        }

        /* Bottom tab bar — mobile only */
        .pd-bottom-nav {
          display: none;
          position: fixed;
          bottom: 0; left: 0; right: 0;
          background: var(--surface);
          border-top: 1px solid var(--border);
          z-index: 100;
          padding-bottom: env(safe-area-inset-bottom);
        }

        .pd-main {
          flex: 1;
          min-width: 0;
          overflow: auto;
          background: var(--bg);
        }

        /* Mobile: hide sidebar, show bottom nav, add bottom padding */
        @media (max-width: 767px) {
          .pd-sidebar { display: none !important; }
          .pd-bottom-nav { display: flex !important; }
          .pd-main { padding-bottom: 64px; }
        }

        /* Nav link in sidebar */
        .pd-nav-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          margin: 0 10px 2px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 400;
          text-decoration: none;
          color: rgba(255,255,255,0.65);
          transition: all 0.15s;
        }
        .pd-nav-link:hover { background: rgba(255,255,255,0.08); color: #fff; text-decoration: none; }
        .pd-nav-link.active {
          background: rgba(255,255,255,0.15);
          color: #fff;
          font-weight: 600;
        }

        /* Bottom nav tab */
        .pd-tab {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 8px 4px;
          font-size: 10px;
          font-weight: 500;
          color: var(--text-3);
          text-decoration: none;
          gap: 3px;
          transition: color 0.15s;
          min-height: 56px;
        }
        .pd-tab.active { color: var(--navy); }
        .pd-tab-icon { font-size: 18px; line-height: 1; }
        .pd-tab-label { font-family: var(--font); }
      `}</style>

      <div className="pd-layout">

        {/* ── Desktop/tablet sidebar ── */}
        <aside className="pd-sidebar">
          {/* Logo area */}
          <div style={{
            padding: '24px 20px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}>
            <div style={{
              fontSize: '15px', fontWeight: 700,
              color: '#FFFFFF', letterSpacing: '0.02em',
            }}>
              Praise Dynasty
            </div>
            <div style={{
              fontSize: '10px', color: 'rgba(255,255,255,0.45)',
              marginTop: '3px', letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}>
              Real Estate · CRM
            </div>
          </div>

          {/* WhatsApp status */}
          <div style={{
            padding: '10px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', alignItems: 'center', gap: '7px',
          }}>
            <div style={{
              width: '7px', height: '7px', borderRadius: '50%', flexShrink: 0,
              background: waStatus === 'online' ? '#34D399'
                : waStatus === 'offline' ? '#F87171' : '#9CA3AF',
            }} />
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>
              WhatsApp {waStatus === 'loading' ? '...' : waStatus === 'online' ? 'Connected' : 'Offline'}
            </span>
          </div>

          {/* Navigation links */}
          <nav style={{ padding: '12px 0', flex: 1 }}>
            {NAV.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`pd-nav-link${path === item.href ? ' active' : ''}`}
              >
                <span style={{ fontSize: '14px', opacity: 0.8 }}>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div style={{
            padding: '14px 20px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', lineHeight: 1.6 }}>
              Asokoro, Abuja<br />
              praisedynastyrealty.com
            </div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main className="pd-main">
          {children}
        </main>

        {/* ── Mobile bottom tab bar ── */}
        <nav className="pd-bottom-nav">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`pd-tab${path === item.href ? ' active' : ''}`}
            >
              <span className="pd-tab-icon">{item.icon}</span>
              <span className="pd-tab-label">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
