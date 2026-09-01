// src/lib/types.ts

export interface Lead {
  id: string
  name: string | null
  phone_number: string
  phone_display: string
  status: string
  ai_paused: boolean
  conversation_state: string
  interest_score: number
  budget_range: string | null
  interest_type: string | null
  location: string | null
  qualification_stage: string | null
  qualification_data: QualificationData | null
  pain_point: string | null
  objection_type: string
  pressure_level: number
  source: string | null
  message_count: number
  last_activity: string | null
  conversation_summary: string | null
  created_at: string
  updated_at: string
}

export interface QualificationData {
  budget: string
  property_type: string
  location: string
  timeline: string
  is_hot: boolean
  completed_at: string
}

export interface Message {
  id: string
  sender: 'USER' | 'AI' | 'AGENT' | 'SYSTEM'
  content: string
  message_type: string
  timestamp: string
  latency_ms: number | null
}

export interface InspectionRequest {
  id: string
  property_name: string
  preferred_date_text: string
  confirmed_datetime: string | null
  status: 'PENDING' | 'CONFIRMED' | 'DECLINED' | 'CANCELLED'
  team_notes: string | null
  notification_sent_at: string
  confirmation_sent_at: string | null
  created_at: string
  buyer_name: string
  buyer_phone: string
  buyer_budget: string
}

export interface PropertyEntry {
  id: string
  document_name: string
  category: string
  image_urls: string[]
  video_url: string | null
  listing_url: string | null
  property_data: PropertyData | null
  is_active: boolean
  created_at: string
}

export interface PropertyData {
  name: string
  location: string
  price: string
  price_instalment?: string
  features?: string[]
}

export interface Metrics {
  period_days: number
  leads: {
    total: number
    low_budget_exited: number
    qualified: number
    hot: number
    booked: number
    human_required: number
    filter_rate_pct: number
    qualification_rate_pct: number
  }
  inspections: {
    total: number
    pending: number
    confirmed: number
  }
  system: { error_events: number }
}
