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
        <span className="section-label-extra" style={{
          fontFamily: 'Inter, sans-serif', textTransform: 'none',
          letterSpacing: 0, color: 'var(--text-3)', fontSize: 12,
        }}>
          układ z perspektywy kierowcy
        </span>
      </div>

      <div className="car-diagram">
        {/* FL */}
        <div className="tire-slot-fl">
          <TireCard position={TIRE_POSITIONS[0].id} label={TIRE_POSITIONS[0].label} animDelay={delays[0]} />
        </div>

        {/* Car silhouette — spans 2 rows */}
        <div className="car-silhouette-col" aria-hidden="true">
          <CarSilhouette />
        </div>

        {/* FR */}
        <div className="tire-slot-fr">
          <TireCard position={TIRE_POSITIONS[1].id} label={TIRE_POSITIONS[1].label} animDelay={delays[1]} />
        </div>

        {/* RL */}
        <div className="tire-slot-rl">
          <TireCard position={TIRE_POSITIONS[2].id} label={TIRE_POSITIONS[2].label} animDelay={delays[2]} />
        </div>

        {/* RR */}
        <div className="tire-slot-rr">
          <TireCard position={TIRE_POSITIONS[3].id} label={TIRE_POSITIONS[3].label} animDelay={delays[3]} />
        </div>
      </div>
    </div>
  )
}
