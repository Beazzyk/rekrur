import { supabase } from './supabase'
import type { ReportSchema } from './schema'
import { TIRE_POSITIONS } from '../types'

// Single RPC call — both tables inserted in one DB transaction.
// Eliminates the orphaned `reports` row risk from the previous two-phase insert.
export async function submitReport(data: ReportSchema): Promise<void> {
  const tiresPayload = TIRE_POSITIONS.map(({ id }) => ({
    position: id,
    tire_brand: data.tires[id].tire_brand,
    size: data.tires[id].size,
    tread_depth_mm: data.tires[id].tread_depth_mm,
    dot: data.tires[id].dot,
    rating: data.tires[id].rating,
    notes: data.tires[id].notes ?? '',
  }))

  const { error } = await supabase.rpc('submit_tyre_report', {
    p_brand: data.brand,
    p_model: data.model,
    p_vin: data.vin,
    p_reporter_email: data.reporter_email ?? '',
    p_tires: tiresPayload,
  })

  if (error) throw new Error(error.message)
}
