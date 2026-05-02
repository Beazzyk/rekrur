interface Props {
  level: 'warn' | 'danger'
  depth: number
  position: string
}

export function WarningBanner({ level, depth, position }: Props) {
  const formatted = depth.toFixed(1).replace('.', ',')
  const text = level === 'danger'
    ? `${position}: ${formatted} mm — poniżej limitu prawnego 1,6 mm`
    : `${position}: głębokość ${formatted} mm — zbliża się do limitu`

  return (
    <div className={`banner ${level}`} role="alert">
      <span style={{ fontSize: 16, lineHeight: 1.2 }}>{level === 'danger' ? '🚨' : '⚠️'}</span>
      <span style={{ flex: 1 }}>{text}</span>
    </div>
  )
}
