import { useState, useRef, useEffect, useId, useMemo } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  options: string[]
  label: string
  error?: string
  disabled?: boolean
  maxVisible?: number
}

export function ComboBox({
  value,
  onChange,
  options,
  label,
  error,
  disabled,
  maxVisible = 8,
}: Props) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputId = useId()
  // WR-04: listboxId needed for aria-controls on the input
  const listboxId = `${inputId}-listbox`

  const filtered = useMemo(() => {
    if (!value) return options
    const q = value.toLowerCase()
    return options.filter((o) => o.toLowerCase().includes(q))
  }, [value, options])

  const visible = filtered.slice(0, maxVisible)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => { setActiveIndex(0) }, [value, open])

  function highlight(text: string, q: string) {
    if (!q) return <>{text}</>
    const i = text.toLowerCase().indexOf(q.toLowerCase())
    if (i < 0) return <>{text}</>
    return (
      <>
        {text.slice(0, i)}
        <mark>{text.slice(i, i + q.length)}</mark>
        {text.slice(i + q.length)}
      </>
    )
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) { setOpen(true); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((a) => Math.min(a + 1, visible.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') {
      e.preventDefault()
      if (visible[activeIndex]) { onChange(visible[activeIndex]); setOpen(false) }
    } else if (e.key === 'Escape') { setOpen(false) }
  }

  const hasValue = !!value

  return (
    <div className="combo-wrap" ref={containerRef}>
      <div className={`field ${hasValue ? 'has-value' : ''} ${error ? 'error' : ''}`}>
        {/* input MUST come before label for CSS ~ sibling selector */}
        <input
          id={inputId}
          value={value || ''}
          disabled={disabled}
          autoComplete="off"
          placeholder=" "
          onChange={(e) => { onChange(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKey}
          style={{ paddingRight: 36 }}
          // WR-04: proper ARIA combobox pattern
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
        />
        <label htmlFor={inputId}>{label}</label>
        <span className={`combo-chev ${open ? 'open' : ''}`} aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5L6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </div>

      {open && visible.length > 0 && (
        <div id={listboxId} className="combo-dropdown" role="listbox">
          {visible.map((opt, i) => (
            <div
              key={opt}
              id={`${listboxId}-opt-${i}`}
              role="option"
              aria-selected={i === activeIndex}
              className={`combo-option ${i === activeIndex ? 'active' : ''}`}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseDown={(e) => { e.preventDefault(); onChange(opt); setOpen(false) }}
            >
              <span>{highlight(opt, value)}</span>
              {i === activeIndex && (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ color: 'var(--accent)', flexShrink: 0 }}>
                  <path d="M3 8.5l3.5 3L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
          ))}
          {filtered.length > maxVisible && (
            <div className="combo-hint">
              + {filtered.length - maxVisible} więcej — wpisz, aby zawęzić
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="field-error" role="alert">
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
