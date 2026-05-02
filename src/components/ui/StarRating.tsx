import { useState, useRef } from 'react'

interface Props {
  value: number
  onChange: (v: number) => void
  error?: string
}

export function StarRating({ value, onChange, error }: Props) {
  const [popKey, setPopKey] = useState(0)
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([])

  const handleClick = (n: number) => {
    onChange(n)
    setPopKey(n)
    setTimeout(() => setPopKey(0), 400)
  }

  // WR-05: roving tabIndex + arrow key navigation (ARIA radio group pattern)
  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      next = Math.min(idx + 1, 4)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      next = Math.max(idx - 1, 0)
    }
    if (next >= 0) {
      handleClick(next + 1)
      buttonsRef.current[next]?.focus()
    }
  }

  // When no star is selected, first star gets focus; otherwise the selected star does.
  const focusIdx = value > 0 ? value - 1 : 0

  return (
    <div>
      <div className="stars" role="radiogroup" aria-label="Ocena">
        {[1, 2, 3, 4, 5].map((n, idx) => (
          <button
            key={n}
            ref={(el) => { buttonsRef.current[idx] = el }}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} gwiazdka`}
            tabIndex={idx === focusIdx ? 0 : -1}
            className={`star ${value >= n ? 'filled' : ''} ${popKey === n ? 'pop' : ''}`}
            onClick={() => handleClick(n)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24"
              fill={value >= n ? 'currentColor' : 'none'}
              stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
              <path d="M12 2.5l2.93 6.18 6.82.7-5.07 4.66 1.42 6.66L12 17.27 5.9 20.7l1.42-6.66L2.25 9.38l6.82-.7L12 2.5z"/>
            </svg>
          </button>
        ))}
      </div>
      {error && (
        <div className="field-error" role="alert" style={{ marginTop: 4 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
            <path d="M12 3.5L21 19H3L12 3.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
            <path d="M12 10v4M12 16.5v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          {error}
        </div>
      )}
    </div>
  )
}
