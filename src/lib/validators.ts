import { TREAD_DANGER_MM, TREAD_WARN_MM } from '../types'

export function getTreadStatus(depth: number): 'ok' | 'warn' | 'danger' {
  if (depth <= TREAD_DANGER_MM) return 'danger'
  if (depth <= TREAD_WARN_MM) return 'warn'
  return 'ok'
}

export function isValidVin(vin: string): boolean {
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin)
}

export function isValidDot(dot: string): boolean {
  // weeks 01–53, year 00–99
  return /^(0[1-9]|[1-4]\d|5[0-3])\d{2}$/.test(dot)
}

export function isValidTyreSize(size: string): boolean {
  return /^\d{3}\/\d{2} R\d{2}$/.test(size)
}
