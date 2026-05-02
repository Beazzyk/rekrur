import { useFormContext, Controller } from 'react-hook-form'
import type { ReportSchema } from '../lib/schema'
import { FieldError } from './ui/FieldError'
import { ComboBox } from './ui/ComboBox'
import { CAR_MAKE_NAMES, CAR_MAKES } from '../data/cars'

export function VehicleSection() {
  const {
    register,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useFormContext<ReportSchema>()

  const selectedMake = watch('brand')
  const vinValue = watch('vin') || ''
  const modelOptions = CAR_MAKES[selectedMake] ?? []

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div className="section-label" style={{ marginBottom: 18 }}>
        <span className="num">01</span>
        <span>Dane pojazdu</span>
        <span className="section-rule" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}
        className="vehicle-grid">

        <Controller
          control={control}
          name="brand"
          render={({ field }) => (
            <ComboBox
              label="Marka pojazdu"
              value={field.value}
              onChange={(v) => {
                field.onChange(v)
                if (v !== selectedMake) setValue('model', '')
              }}
              options={CAR_MAKE_NAMES}
              error={errors.brand?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="model"
          render={({ field }) => (
            <ComboBox
              label={selectedMake ? 'Model pojazdu' : 'Model (wybierz najpierw markę)'}
              value={field.value}
              onChange={field.onChange}
              options={modelOptions}
              error={errors.model?.message}
            />
          )}
        />

        <div style={{ gridColumn: 'span 2' }}>
          <div className={`field ${vinValue ? 'has-value' : ''} ${errors.vin ? 'error' : ''}`}>
            <input
              {...register('vin')}
              id="vin"
              placeholder=" "
              maxLength={17}
              autoCapitalize="characters"
              inputMode="text"
              className="font-mono"
              style={{ letterSpacing: '0.18em', paddingRight: 56 }}
            />
            <label htmlFor="vin">VIN — numer nadwozia (17 znaków)</label>
            <div style={{
              position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
              fontSize: 11, color: 'var(--text-3)',
              fontFamily: 'JetBrains Mono, monospace',
            }}>
              {vinValue.length}/17
            </div>
          </div>
          <FieldError message={errors.vin?.message} />
        </div>

        <div style={{ gridColumn: 'span 2' }}>
          <div className={`field ${watch('reporter_email') ? 'has-value' : ''} ${errors.reporter_email ? 'error' : ''}`}>
            <input
              {...register('reporter_email')}
              id="email"
              type="email"
              placeholder=" "
              inputMode="email"
              autoComplete="email"
            />
            <label htmlFor="email">Email zgłaszającego (opcjonalnie)</label>
          </div>
          <FieldError message={errors.reporter_email?.message} />
        </div>
      </div>
    </div>
  )
}
