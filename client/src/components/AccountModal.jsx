import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, CircleAlert, LogOut, UserRound, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { validateDeliveryFields } from '../lib/validate.js'
import AddressFields from './AddressFields.jsx'
import AuthPanel from './AuthPanel.jsx'
import './AccountModal.css'

const FIELD_KEYS = ['fullName', 'phone', 'country', 'city', 'areaCode', 'address']

function userToForm(user) {
  const source = user ?? {}
  return {
    fullName: source.fullName ?? '',
    phone: source.phone ?? '',
    country: source.country ?? '',
    city: source.city ?? '',
    areaCode: source.areaCode ?? '',
    address: source.address ?? '',
  }
}

function AccountPanel({ titleId }) {
  const { user, updateProfile, logout } = useAuth()
  const [values, setValues] = useState(() => userToForm(user))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [savedMessage, setSavedMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const busy = saving || signingOut

  useEffect(() => {
    setValues(userToForm(user))
  }, [user])

  const saved = userToForm(user)
  const isDirty = FIELD_KEYS.some((key) => (values[key] ?? '').trim() !== (saved[key] ?? '').trim())

  function updateField(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setSavedMessage('')
    setFormError('')
  }

  async function handleSave(event) {
    event.preventDefault()
    if (busy) return
    const nextErrors = validateDeliveryFields(values)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      setSavedMessage('')
      return
    }
    setSaving(true)
    setErrors({})
    setFormError('')
    setSavedMessage('')
    try {
      const payload = Object.fromEntries(FIELD_KEYS.map((key) => [key, (values[key] ?? '').trim()]))
      await updateProfile(payload)
      setSavedMessage('Your saved delivery details were updated.')
    } catch (error) {
      if (error?.fields) setErrors(error.fields)
      setFormError(error?.message || 'We could not save your details right now. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleSignOut() {
    if (busy) return
    setSigningOut(true)
    setFormError('')
    try {
      await logout()
    } catch (error) {
      setFormError(error?.message || 'We could not sign you out right now. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  const firstName = (user?.fullName ?? '').trim().split(/\s+/)[0] || 'there'

  return (
    <section className="account-panel" aria-labelledby={titleId}>
      <header className="account-panel__head">
        <span className="account-panel__avatar" aria-hidden="true">
          <UserRound size={22} />
        </span>
        <div>
          <p className="eyebrow">Your account</p>
          <h2 className="auth-panel__title" id={titleId}>Welcome, {firstName}</h2>
          <p className="auth-panel__description">Signed in as {user?.email}</p>
        </div>
      </header>

      <div className="account-panel__section">
        <div className="account-panel__section-head">
          <h3>Saved delivery details</h3>
          <p>These details pre-fill checkout automatically. Edit them here whenever your address or phone number changes.</p>
        </div>

        {savedMessage && (
          <div className="notice notice--accent account-panel__alert" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <p>{savedMessage}</p>
          </div>
        )}
        {formError && (
          <div className="notice notice--error account-panel__alert" role="alert">
            <CircleAlert size={16} aria-hidden="true" />
            <p>{formError}</p>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSave} noValidate>
          <AddressFields
            idPrefix="account-saved"
            nameLabel="Full name"
            values={values}
            errors={errors}
            onChange={updateField}
            disabled={busy}
          />
          <div className="account-panel__actions">
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy || !isDirty}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            {isDirty && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setValues(saved)
                  setErrors({})
                  setSavedMessage('')
                  setFormError('')
                }}
                disabled={busy}
              >
                Undo changes
              </button>
            )}
            <button type="button" className="btn btn--secondary btn--sm account-panel__signout" onClick={handleSignOut} disabled={busy}>
              <LogOut size={15} aria-hidden="true" /> {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default function AccountModal() {
  const { user, status, bootError, accountOpen, authView, setAuthView, closeAccount, refreshUser } = useAuth()
  const titleId = useId()
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    if (!accountOpen) return undefined
    previousFocusRef.current = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeAccount()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')
      const list = focusable ? [...focusable].filter((element) => element.offsetParent !== null) : []
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      const previous = previousFocusRef.current
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [accountOpen, closeAccount])

  if (!accountOpen) return null

  return createPortal(
    <div
      className="account-modal-overlay"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) closeAccount() }}
    >
      <section
        id="account-dialog"
        className={`account-modal${user ? ' account-modal--account' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
      >
        <button
          ref={closeRef}
          type="button"
          className="account-modal__close"
          onClick={closeAccount}
          aria-label="Close account dialog"
        >
          <X size={19} aria-hidden="true" />
        </button>

        {user ? (
          <AccountPanel titleId={titleId} />
        ) : (
          <>
            {status === 'error' && (
              <div className="notice notice--warning account-modal__status">
                <CircleAlert size={16} aria-hidden="true" />
                <p>
                  {bootError || 'The account service is not reachable right now.'}{' '}
                  <button type="button" className="auth-link" onClick={() => refreshUser()}>Try again</button>
                </p>
              </div>
            )}
            <AuthPanel
              key={authView}
              initialView={authView}
              titleId={titleId}
              onSuccess={() => setAuthView('login')}
            />
          </>
        )}
      </section>
    </div>,
    document.body,
  )
}
