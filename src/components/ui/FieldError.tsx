export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div className="field-error" role="alert">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <path d="M12 3.5L21 19H3L12 3.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
        <path d="M12 10v4M12 16.5v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
      {message}
    </div>
  )
}
