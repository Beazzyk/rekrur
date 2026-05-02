import { useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { reportSchema } from './lib/schema'
import type { ReportSchema } from './lib/schema'
import { submitReport } from './lib/submitReport'
import { VehicleSection } from './components/VehicleSection'
import { WheelGrid } from './components/WheelGrid'
import { SuccessScreen } from './components/SuccessScreen'
import { getTreadStatus } from './lib/validators'
import { TIRE_POSITIONS } from './types'
import type { FormState } from './types'

// WR-01: NaN is what valueAsNumber gives for an empty number input.
// The schema preprocessor converts NaN→undefined so Zod surfaces a clean message.
// We still need a numeric cast here to satisfy ReportSchema's type.
const DEFAULT_TIRE = {
  tire_brand: '',
  size: '',
  tread_depth_mm: NaN as number,
  dot: '',
  rating: 0,
  notes: '',
}

const DEFAULT_VALUES: ReportSchema = {
  brand: '', model: '', vin: '', reporter_email: '',
  tires: {
    FL: { ...DEFAULT_TIRE },
    FR: { ...DEFAULT_TIRE },
    RL: { ...DEFAULT_TIRE },
    RR: { ...DEFAULT_TIRE },
  },
}

const SAMPLE: ReportSchema = {
  brand: 'Volkswagen', model: 'Passat',
  vin: 'WVWZZZ3CZ8E123456',
  reporter_email: 'kowalski@example.pl',
  tires: {
    FL: { tire_brand: 'Michelin',    size: '225/45 R17', tread_depth_mm: 4.2, dot: '2324', rating: 4, notes: '' },
    FR: { tire_brand: 'Michelin',    size: '225/45 R17', tread_depth_mm: 3.8, dot: '2324', rating: 4, notes: 'Lekkie nierówne zużycie po wewnętrznej' },
    RL: { tire_brand: 'Continental', size: '225/45 R17', tread_depth_mm: 2.7, dot: '1922', rating: 3, notes: 'Bieżnik zbliża się do limitu' },
    RR: { tire_brand: 'Continental', size: '225/45 R17', tread_depth_mm: 1.4, dot: '1922', rating: 2, notes: 'Wymiana konieczna — poniżej limitu prawnego' },
  },
}

export default function App() {
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [errorKey, setErrorKey] = useState(0)
  const [submitted, setSubmitted] = useState<ReportSchema | null>(null)

  const methods = useForm<ReportSchema>({
    resolver: zodResolver(reportSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onBlur',
  })

  const watchedTires = methods.watch('tires')

  const tireWarnings = TIRE_POSITIONS.flatMap(({ id, label }) => {
    const t = watchedTires?.[id]
    if (!t) return []
    const depth = typeof t.tread_depth_mm === 'number' ? t.tread_depth_mm : parseFloat(String(t.tread_depth_mm))
    if (isNaN(depth) || depth < 0) return []
    const status = getTreadStatus(depth)
    if (status === 'ok') return []
    return [{ label, status, depth }]
  })

  const onSubmit = async (data: ReportSchema) => {
    if (formState === 'loading') return
    setFormState('loading')
    setErrorMessage('')
    try {
      await submitReport(data)
      setSubmitted(data)
      setFormState('success')
    } catch (err) {
      setFormState('error')
      setErrorMessage(err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd.')
      setErrorKey((k) => k + 1)
      setTimeout(() => {
        document.getElementById('submit-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }, 50)
    }
  }

  const onInvalidSubmit = () => {
    setErrorMessage('Uzupełnij wymagane pola — sprawdź podświetlone sekcje.')
    setFormState('error')
    setErrorKey((k) => k + 1)
    setTimeout(() => {
      const el = document.querySelector('.field.error')
      if (el) {
        const rect = el.getBoundingClientRect()
        window.scrollTo({ top: window.scrollY + rect.top - 120, behavior: 'smooth' })
      }
    }, 60)
  }

  const handleReset = () => {
    methods.reset(DEFAULT_VALUES)
    setFormState('idle')
    setErrorMessage('')
    setSubmitted(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const loadSample = () => {
    methods.reset(SAMPLE)
    setFormState('idle')
    setErrorMessage('')
  }

  if (formState === 'success' && submitted) {
    return (
      <div className="grid-backdrop" style={{ minHeight: '100vh', position: 'relative' }}>
        <AppHeader compact />
        <main style={{ maxWidth: 980, margin: '0 auto', padding: '40px 24px 80px', position: 'relative', zIndex: 1 }}>
          <SuccessScreen onReset={handleReset} summary={submitted!} />
        </main>
      </div>
    )
  }

  return (
    <div className="grid-backdrop" style={{ minHeight: '100vh', position: 'relative' }}>
      <AppHeader onLoadSample={loadSample} />

      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 120px', position: 'relative', zIndex: 1 }}>
        {/* Page title */}
        <div style={{ marginBottom: 28, opacity: 0, animation: 'fadeInUp 500ms ease-out forwards' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span className="kbd" style={{ fontSize: 10, letterSpacing: '0.12em' }}>RAPORT · NEW</span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
              · {new Date().toLocaleDateString('pl-PL', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}
            </span>
          </div>
          <h1 className="font-display" style={{ fontSize: 36, margin: 0, fontWeight: 700, lineHeight: 1.1, color: 'var(--text)' }}>
            Inspekcja stanu opon
          </h1>
          <p style={{ color: 'var(--text-2)', fontSize: 15, marginTop: 10, maxWidth: 640 }}>
            Wypełnij raport dla wszystkich czterech kół pojazdu. System automatycznie ostrzeże,
            jeśli głębokość bieżnika zbliża się do limitu prawnego (1,6 mm).
          </p>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit, onInvalidSubmit)} noValidate>
            <div style={{ display: 'grid', gap: 24 }}>
              <VehicleSection />
              <WheelGrid />

              {/* Aggregate tread warnings */}
              {tireWarnings.length > 0 && (
                <div
                  className="glass-card"
                  role="alert"
                  aria-live="polite"
                  style={{ padding: 18, animation: 'slideDown 320ms ease-out', borderColor: 'rgba(var(--warn-rgb), 0.35)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: 18 }}>⚠️</span>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#fde68a' }}>Ostrzeżenia o bieżniku</div>
                    <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
                      Formularz nadal można wysłać
                    </span>
                  </div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {tireWarnings.map(({ label, status, depth }, i) => (
                      <div key={i} className={`banner ${status}`} role="alert">
                        <span style={{ fontSize: 16, lineHeight: 1.2 }}>{status === 'danger' ? '🚨' : '⚠️'}</span>
                        <span style={{ flex: 1 }}>
                          {status === 'danger'
                            ? `${label}: ${depth.toFixed(1).replace('.', ',')} mm — poniżej limitu prawnego 1,6 mm`
                            : `${label}: głębokość ${depth.toFixed(1).replace('.', ',')} mm — zbliża się do limitu`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Error banner */}
              {formState === 'error' && (
                <div
                  key={errorKey}
                  id="submit-error"
                  className="banner danger shake"
                  role="alert"
                  aria-live="assertive"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 3.5L21 19H3L12 3.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                    <path d="M12 10v4M12 16.5v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                  </svg>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>Nie udało się zapisać raportu</div>
                    <div style={{ fontSize: 13, opacity: 0.9 }}>{errorMessage}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormState('idle')}
                    style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer', opacity: 0.7, padding: 4 }}
                    aria-label="Zamknij"
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              )}

              {/* Submit row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingTop: 4 }}>
                <div style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--success)', boxShadow: '0 0 8px var(--success)', display: 'inline-block' }} />
                    System online
                  </span>
                  <span className="font-mono" style={{ fontSize: 11 }}>RZECZOZNAWCA · MC-2024</span>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-ghost" onClick={handleReset}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Wyczyść
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={formState === 'loading'}>
                    {formState === 'loading' ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.9s linear infinite' }}>
                          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2"/>
                          <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        Zapisywanie...
                      </>
                    ) : (
                      <>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                          <path d="M3 12L21 4l-4 17-4-7-7-2z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                        </svg>
                        Wyślij raport
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </FormProvider>
      </main>

    </div>
  )
}

// IN-02: removed unused accent/onAccentChange props
interface HeaderProps {
  onLoadSample?: () => void
  compact?: boolean
}

function AppHeader({ onLoadSample, compact }: HeaderProps) {
  return (
    <header className="mc-header">
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="brand-mark">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9.5" stroke="url(#bg1)" strokeWidth="1.5"/>
            <circle cx="12" cy="12" r="2" fill="url(#bg1)"/>
            <path d="M12 4v6M12 14v6M4 12h6M14 12h6" stroke="url(#bg1)" strokeWidth="1.5" strokeLinecap="round"/>
            <defs>
              <linearGradient id="bg1" x1="0" y1="0" x2="24" y2="24">
                <stop offset="0" stopColor="#60a5fa"/>
                <stop offset="1" stopColor="#fbbf24"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <span className="brand-text">MOTOCONTROLER</span>
          <span style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>System oceny stanu opon</span>
        </div>
        <div style={{ flex: 1 }} />
        {!compact && onLoadSample && (
          <button type="button" className="btn btn-ghost" onClick={onLoadSample}
            style={{ padding: '8px 14px', fontSize: 12.5 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3zM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14zM5 4l.6 1.6L7 6l-1.4.4L5 8l-.6-1.6L3 6l1.4-.4L5 4z"/>
            </svg>
            Załaduj próbkę
          </button>
        )}
      </div>
    </header>
  )
}
