// src/lib/api.ts
const BASE = process.env.NEXT_PUBLIC_API_URL || ''
const KEY  = process.env.NEXT_PUBLIC_ADMIN_KEY || ''

const h = { 'X-Admin-Key': KEY, 'Content-Type': 'application/json' }

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...opts, headers: { ...h, ...(opts.headers || {}) }, cache: 'no-store',
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`)
  return res.json()
}

export const getLeads = (status?: string) =>
  req<any>(status ? `/dashboard/leads?status=${status}` : '/dashboard/leads')

export const getLead = (id: string) => req<any>(`/dashboard/leads/${id}`)

export const getMessages = (id: string) =>
  req<any>(`/dashboard/leads/${id}/messages`)

export const pauseLead = (id: string, paused: boolean) =>
  req<any>(`/dashboard/leads/${id}/pause`, {
    method: 'PATCH', body: JSON.stringify({ ai_paused: paused }),
  })

export const resumeLead = (id: string) =>
  req<any>(`/dashboard/leads/${id}/resume`, { method: 'POST' })

export const getInspections = (status?: string) =>
  req<any>(status ? `/dashboard/inspections?status=${status}` : '/dashboard/inspections')

export const confirmInspection = (id: string, datetime?: string) =>
  req<any>(`/dashboard/inspections/${id}/confirm`, {
    method: 'PATCH', body: JSON.stringify({ confirmed_datetime: datetime || '' }),
  })

export const declineInspection = (id: string) =>
  req<any>(`/dashboard/inspections/${id}/decline`, { method: 'PATCH' })

export const getMetrics = (days = 7) =>
  req<any>(`/dashboard/metrics?days=${days}`)

export const getProperties = () =>
  req<any>('/dashboard/kb?active_only=false')

export const deactivateProperty = (id: string) =>
  req<any>(`/dashboard/kb/${id}/deactivate`, { method: 'DELETE' })

export const getHealth = () =>
  req<any>('/health')
