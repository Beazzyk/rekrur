import { TIRE_POSITIONS } from '../types'
import { TireCard } from './TireCard'
import { CarSilhouette } from './CarSilhouette'

export function WheelGrid() {
  const delays = [0, 100, 200, 300]

  return (
    <div>
      <div className="section-label" style={{ marginBottom: 10 }}>
        <span className="num">02</span>
        <span>Stan opon — 4 koła</span>
        <span className="section-rule" />
        <span style={{
          fontFamily: 'Inter, sans-serif', textTransform: 'none',
          letterSpacing: 0, color: 'var(--text-3)', fontSize: 12,
        }}>
          układ z perspektywy kierowcy
        </span>
      </div>

      <div className="car-diagram">
        {/* FL */}
        <div style={{ gridColumn: 1, gridRow: 1 }}>
          <TireCard position={TIRE_POSITIONS[0].id} label={TIRE_POSITIONS[0].label} animDelay={delays[0]} />
        </div>

        {/* Car silhouette — spans 2 rows */}
        <div className="car-silhouette-col" style={{ gridColumn: 2, gridRow: '1 / span 2', width: 220, height: 660, position: 'relative' }} aria-hidden="true">
          <CarSilhouette />
        </div>

        {/* FR */}
        <div style={{ gridColumn: 3, gridRow: 1 }}>
          <TireCard position={TIRE_POSITIONS[1].id} label={TIRE_POSITIONS[1].label} animDelay={delays[1]} />
        </div>

        {/* RL */}
        <div style={{ gridColumn: 1, gridRow: 2 }}>
          <TireCard position={TIRE_POSITIONS[2].id} label={TIRE_POSITIONS[2].label} animDelay={delays[2]} />
        </div>

        {/* RR */}
        <div style={{ gridColumn: 3, gridRow: 2 }}>
          <TireCard position={TIRE_POSITIONS[3].id} label={TIRE_POSITIONS[3].label} animDelay={delays[3]} />
        </div>
      </div>
    </div>
  )
}
