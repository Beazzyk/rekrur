import { useState } from 'react'
import { useFormContext, Controller } from 'react-hook-form'
import type { ReportSchema } from '../lib/schema'
import { TIRE_POSITIONS } from '../types'
import type { TirePosition } from '../types'
import { getTreadStatus } from '../lib/validators'
import { StarRating } from './ui/StarRating'
import { FieldError } from './ui/FieldError'
import { WarningBanner } from './ui/WarningBanner'
import { ComboBox } from './ui/ComboBox'
import { TIRE_BRANDS, TIRE_SIZES } from '../data/tires'

interface Props {
  position: TirePosition
  label: string
  animDelay?: number
}

export function TireCard({ position, label, animDelay = 0 }: Props) {
  const {
    register,
    watch,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useFormContext<ReportSchema>()

  const [copied, setCopied] = useState(false)

  const handleCopyToAll = () => {
    const current = getValues(`tires.${position}`)
    TIRE_POSITIONS.forEach(({ id }) => {
      setValue(`tires.${id}`, { ...current }, { shouldDirty: true })
    })
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const prefix = `tires.${position}` as const
  const tireErrors = errors.tires?.[position]

  const rawDepth = watch(`tires.${position}.tread_depth_mm`)
  const depth = typeof rawDepth === 'number' ? rawDepth : parseFloat(String(rawDepth))
  const hasDepth = !isNaN(depth) && depth >= 0
  const treadStatus = hasDepth ? getTreadStatus(depth) : 'ok'
  const treadDanger = treadStatus === 'danger'
  const treadWarn = treadStatus === 'warn'

  const treadPct = hasDepth ? Math.max(0, Math.min(100, (depth / 8) * 100)) : 0
  const fillCls = treadDanger ? 'danger' : treadWarn ? 'warn' : ''
  const treadFieldCls = treadDanger ? 'tread-danger' : treadWarn ? 'tread-warn' : ''

  const notesValue = watch(`tires.${position}.notes`) || ''
  const hasData = !!watch(`tires.${position}.tire_brand`)

  return (
    <div
      className={`glass-card tire-card tire-card-${position}`}
      style={{
        padding: 18,
        animation: `slideUpFade 600ms ${animDelay}ms cubic-bezier(0.22,1,0.36,1) backwards`,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div className="pos-badge">
          <span className="dot" />
          <span>{position} · {label}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {hasData && (
            <button
              type="button"
              className={`btn-copy-all${copied ? ' copied' : ''}`}
              onClick={handleCopyToAll}
              title="Kopiuj dane tej opony do wszystkich kół"
            >
              {copied ? (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Skopiowano
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" stroke="currentColor" strokeWidth="1.6"/>
                  </svg>
                  Do wszystkich
                </>
              )}
            </button>
          )}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
            style={{ color: 'rgba(255,255,255,0.18)' }} aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/>
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.4"/>
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          </svg>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {/* Tire brand */}
        <Controller
          control={control}
          name={`${prefix}.tire_brand`}
          render={({ field }) => (
            <ComboBox
              label="Marka opony"
              value={field.value}
              onChange={field.onChange}
              options={TIRE_BRANDS}
              error={tireErrors?.tire_brand?.message}
            />
          )}
        />

        {/* Size */}
        <Controller
          control={control}
          name={`${prefix}.size`}
          render={({ field }) => (
            <ComboBox
              label="Rozmiar (np. 205/55 R16)"
              value={field.value}
              onChange={field.onChange}
              options={TIRE_SIZES}
              error={tireErrors?.size?.message}
            />
          )}
        />

        {/* Tread depth */}
        <div>
          <div className={`field no-spin ${hasDepth ? 'has-value' : ''} ${tireErrors?.tread_depth_mm ? 'error' : ''} ${treadFieldCls}`}>
            <input
              {...register(`${prefix}.tread_depth_mm`, { valueAsNumber: true })}
              id={`tread-${position}`}
              type="number"
              step="0.1"
              min="0"
              max="20"
              inputMode="decimal"
              className="no-spin"
              placeholder=" "
              style={{ paddingRight: 40 }}
            />
            <label htmlFor={`tread-${position}`}>Głębokość bieżnika</label>
            <div style={{
              position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
              fontSize: 11,
              color: treadDanger ? 'var(--danger)' : treadWarn ? 'var(--warn)' : 'var(--text-3)',
              fontFamily: 'JetBrains Mono, monospace', fontWeight: 600,
            }} aria-hidden="true">
              mm
            </div>
          </div>

          {/* Tread bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
            <div className="tread-bar" style={{ flex: 1 }} aria-hidden="true">
              <div className={`tread-fill ${fillCls}`} style={{ width: `${treadPct}%` }} />
            </div>
            <div style={{
              fontSize: 10.5, fontFamily: 'JetBrains Mono, monospace',
              color: 'var(--text-3)', minWidth: 56, textAlign: 'right',
            }} aria-hidden="true">
              {hasDepth ? `${depth.toFixed(1).replace('.', ',')} / 8 mm` : '— / 8 mm'}
            </div>
          </div>

          {/* WR-06: use WarningBanner component instead of duplicated markup */}
          {treadDanger && <WarningBanner level="danger" depth={depth} position={label} />}
          {treadWarn && !treadDanger && <WarningBanner level="warn" depth={depth} position={label} />}

          <FieldError message={tireErrors?.tread_depth_mm?.message} />
        </div>

        {/* DOT + Rating side by side */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div>
            {/* WR-03: use Controller so the filtered value is stored in RHF immediately,
                instead of mutating e.target.value (which RHF reads before the callback). */}
            <Controller
              control={control}
              name={`${prefix}.dot`}
              render={({ field }) => (
                <div className={`field font-mono ${field.value ? 'has-value' : ''} ${tireErrors?.dot ? 'error' : ''}`}>
                  <input
                    id={`dot-${position}`}
                    value={field.value || ''}
                    onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    onBlur={field.onBlur}
                    placeholder=" "
                    inputMode="numeric"
                    maxLength={4}
                    className="font-mono"
                    style={{ letterSpacing: '0.16em' }}
                  />
                  <label htmlFor={`dot-${position}`}>DOT (TTRR)</label>
                </div>
              )}
            />
            <FieldError message={tireErrors?.dot?.message} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'center', paddingLeft: 4 }}>
            <span style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.1em' }}>
              OCENA
            </span>
            <Controller
              control={control}
              name={`${prefix}.rating`}
              render={({ field }) => (
                <StarRating
                  value={field.value ?? 0}
                  onChange={field.onChange}
                  error={tireErrors?.rating?.message}
                />
              )}
            />
          </div>
        </div>

        {/* Notes */}
        <div className={`field ${notesValue ? 'has-value' : ''}`}>
          <textarea
            {...register(`${prefix}.notes`)}
            id={`notes-${position}`}
            placeholder=" "
            rows={2}
          />
          <label htmlFor={`notes-${position}`}>Uwagi (opcjonalnie)</label>
        </div>
      </div>
    </div>
  )
}
