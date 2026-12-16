const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function validateEmail(value) {
  const email = text(value).toLowerCase()
  if (!EMAIL_PATTERN.test(email) || email.length > 254) return 'Enter a valid email address.'
  return ''
}

export function validatePassword(value) {
  if (value.length < 8 || value.length > 128) return 'Password must be 8–128 characters.'
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Password must include at least one letter and one number.'
  return ''
}

export function validateDeliveryFields(values) {
  const errors = {}
  const fullName = text(values.fullName)
  const phone = text(values.phone)
  const country = text(values.country)
  const city = text(values.city)
  const areaCode = text(values.areaCode)
  const address = text(values.address)

  if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Enter a full name (2–120 characters).'
  }
  const phoneDigits = phone.replace(/\D/g, '')
  if (!/^[+()\d\s.-]{7,24}$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid phone number (7–15 digits).'
  }
  if (country.length < 2 || country.length > 80) {
    errors.country = 'Enter a country.'
  }
  if (city.length < 2 || city.length > 80) {
    errors.city = 'Enter a city.'
  }
  if (areaCode.length < 2 || areaCode.length > 16 || !/^[A-Za-z0-9][A-Za-z0-9\s-]*$/.test(areaCode)) {
    errors.areaCode = 'Enter a valid city or area code (2–16 characters).'
  }
  if (address.length < 8 || address.length > 300) {
    errors.address = 'Enter a complete delivery address (8–300 characters).'
  }
  return errors
}

export function validateLoginFields(values) {
  const errors = {}
  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError
  if (!values.password) errors.password = 'Enter your password.'
  return errors
}

export function validateRegistrationFields(values) {
  const errors = validateDeliveryFields(values)
  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError
  const passwordError = validatePassword(values.password ?? '')
  if (passwordError) errors.password = passwordError
  if ((values.confirmPassword ?? '') !== (values.password ?? '')) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}
