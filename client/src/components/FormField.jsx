export default function FormField({
  id,
  label,
  error,
  hint,
  wide = false,
  multiline = false,
  type = 'text',
  value,
  onChange,
  autoComplete,
  placeholder,
  disabled = false,
  readOnly = false,
  inputMode,
  maxLength,
  name,
  rows = 3,
}) {
  const describedBy = [error ? `${id}-error` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined
  const shared = {
    id,
    name: name ?? id,
    className: multiline ? 'textarea' : 'input',
    value,
    disabled,
    readOnly,
    placeholder,
    autoComplete,
    inputMode,
    maxLength,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    onChange: (event) => onChange?.(event.target.value, event),
  }

  return (
    <div className={`form-field${error ? ' has-error' : ''}${wide ? ' address-fields__wide' : ''}`}>
      <label className="field-label" htmlFor={id}>
        {label}
        {multiline ? <textarea {...shared} rows={rows} /> : <input {...shared} type={type} />}
      </label>
      {hint && <p className="form-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="form-field__error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  )
}
