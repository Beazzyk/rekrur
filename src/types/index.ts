export type TirePosition = 'FL' | 'FR' | 'RL' | 'RR'

export interface TireData {
  tire_brand: string
  size: string
  tread_depth_mm: number
  dot: string
  rating: number
  notes?: string
}

export interface ReportFormData {
  brand: string
  model: string
  vin: string
  reporter_email?: string
  tires: Record<TirePosition, TireData>
}

export type FormState = 'idle' | 'loading' | 'success' | 'error'

export const TIRE_POSITIONS: { id: TirePosition; label: string }[] = [
  { id: 'FL', label: 'Przód-L' },
  { id: 'FR', label: 'Przód-P' },
  { id: 'RL', label: 'Tył-L' },
  { id: 'RR', label: 'Tył-P' },
]

export const TREAD_WARN_MM = 3
export const TREAD_DANGER_MM = 1.6
