import { TIRE_POSITIONS } from '../types'
import type { ReportSchema } from '../lib/schema'
import { getTreadStatus } from '../lib/validators'

interface Props {
  onReset: () => void
  summary: ReportSchema
}

export function SuccessScreen({ onReset, summary }: Props) {
  const colorMap = { ok: '#22c55e', warn: '#f59e0b', danger: '#ef4444' }

  return (
    <div style={{ position: 'relative', padding: '60px 20px', textAlign: 'center' }}>
      {/* Radial pulse bg */}
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
        <div style={{
          width: 480, height: 480, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,197,94,0.18), transparent 60%)',
          animation: 'successPulse 2.4s ease-in-out infinite',
        }} />
      </div>

      <div style={{ position: 'relative' }}>
        {/* Animated checkmark */}
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none"
          style={{ display: 'block', margin: '0 auto 28px' }}>
          <circle cx="60" cy="60" r="50" stroke="rgba(34,197,94,0.25)" strokeWidth="2" fill="rgba(34,197,94,0.06)" />
          <circle className="check-circle" cx="60" cy="60" r="35"
            stroke="#22c55e" strokeWidth="3" fill="none"
            strokeLinecap="round" transform="rotate(-90 60 60)" />
          <path className="check-tick"
            d="M44 62 L56 74 L78 50"
            stroke="#22c55e" strokeWidth="4"
            strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>

        <h2 className="font-display" style={{
          fontSize: 36, margin: 0, fontWeight: 700,
          opacity: 0, animation: 'fadeInUp 500ms 400ms ease-out forwards',
        }}>
          Raport zapisany!
        </h2>
        <p style={{
          color: 'var(--text-2)', fontSize: 15, marginTop: 12,
          opacity: 0, animation: 'fadeInUp 500ms 550ms ease-out forwards',
        }}>
          Dane zostały poprawnie przesłane do systemu.
        </p>

        {/* Summary card */}
        {(
          <div className="glass-card" style={{
            maxWidth: 540, margin: '32px auto', padding: 18,
            textAlign: 'left',
            opacity: 0, animation: 'fadeInUp 500ms 650ms ease-out forwards',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.15em' }}>POJAZD</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{summary.brand} {summary.model}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.15em' }}>VIN</div>
                <div className="font-mono" style={{ fontSize: 12, marginTop: 4, letterSpacing: '0.1em' }}>{summary.vin}</div>
              </div>
            </div>
            <div className="divider" style={{ margin: '12px 0' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }}>
              {TIRE_POSITIONS.map(({ id }) => {
                const t = summary.tires[id]
                const depth = typeof t.tread_depth_mm === 'number' ? t.tread_depth_mm : parseFloat(String(t.tread_depth_mm))
                const status = !isNaN(depth) ? getTreadStatus(depth) : 'ok'
                return (
                  <div key={id} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 10px', borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border)',
                  }}>
                    <span className="font-mono" style={{ fontSize: 10.5, color: 'var(--text-3)', letterSpacing: '0.1em' }}>{id}</span>
                    <span style={{ fontSize: 13, flex: 1 }}>{t.tire_brand || '—'}</span>
                    <span style={{ fontSize: 12.5, fontFamily: 'JetBrains Mono, monospace', color: colorMap[status], fontWeight: 600 }}>
                      {!isNaN(depth) ? `${depth.toFixed(1).replace('.', ',')} mm` : '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary"
          onClick={onReset}
          style={{ marginTop: 8, opacity: 0, animation: 'bounceIn 600ms 700ms cubic-bezier(0.22,1.4,0.36,1) forwards' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Wypełnij kolejne zgłoszenie
        </button>
      </div>
    </div>
  )
}
