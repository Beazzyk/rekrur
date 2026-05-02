import { z } from 'zod'

export const tireSchema = z.object({
  tire_brand: z.string().min(1, 'Podaj markę opony'),
  size: z
    .string()
    .regex(/^\d{3}\/\d{2} R\d{2}$/, 'Format: 205/55 R16'),
  // WR-01: z.number({ message }) covers the NaN case (valueAsNumber on empty input gives NaN).
  // Zod v4 rejects NaN as an invalid number type and surfaces the custom message.
  tread_depth_mm: z
    .number({ message: 'Podaj głębokość bieżnika' })
    .min(0, 'Minimalna wartość to 0')
    .max(20, 'Maksymalna wartość to 20'),
  // Last 4 digits: week (01–53) + year (00–99)
  dot: z
    .string()
    .regex(/^(0[1-9]|[1-4]\d|5[0-3])\d{2}$/, 'Format: TTRR (np. 2324 = tydzień 23, rok 2024)'),
  rating: z
    .number({ message: 'Wybierz ocenę' })
    .int()
    .min(1, 'Wybierz ocenę (1–5)')
    .max(5, 'Maksymalna ocena to 5'),
  notes: z.string().optional(),
})

export const vehicleSchema = z.object({
  brand: z.string().min(1, 'Podaj markę pojazdu'),
  model: z.string().min(1, 'Podaj model pojazdu'),
  // ISO 3779: 17 chars, no I O Q
  vin: z
    .string()
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'VIN: 17 znaków (bez I, O, Q)'),
  // WR-02: .optional() accepts undefined; .refine() skips validation when value is empty/falsy
  // so '' passes silently. Non-empty strings are validated as email.
  // Avoids the fragile .or(z.literal('')) union from Zod v3 which breaks in Zod v4.
  reporter_email: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'Nieprawidłowy adres email',
    ),
})

export const reportSchema = vehicleSchema.extend({
  tires: z.object({
    FL: tireSchema,
    FR: tireSchema,
    RL: tireSchema,
    RR: tireSchema,
  }),
})

export type ReportSchema = z.infer<typeof reportSchema>
