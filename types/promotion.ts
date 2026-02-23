export interface Promotion {
  id: number
  title: string
  badge_label: string
  description: string
  features: string[]
  discount_percentage: number
  base_price: number
  total_slots: number | null
  remaining_slots: number | null
  expires_at: string | null
  image_path: string
  active: boolean
  created_at: string
}