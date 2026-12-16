import { randomUUID } from 'node:crypto'
import { HttpError, parseCookies, readJsonBody, sendJson, serializeCookie } from '../middleware/http.js'
import {
  SESSION_COOKIE,
  SESSION_TTL_MS,
  createSessionToken,
  hashPassword,
  hashSessionToken,
  publicUser,
  validateLogin,
  validateProfileUpdate,
  validateRegistration,
  verifyPassword,
} from '../services/authService.js'

function isSecureRequest(req, env) {
  if (String(env.FORGE_COOKIE_SECURE || '').toLowerCase() === 'true') return true
  return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
}

function createSessionCookie(req, res, store, user, env) {
  const { token, tokenHash } = createSessionToken()
  const now = Date.now()
  store.createSession({
    tokenHash,
    userId: user.id,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  })
  res.setHeader(
    'Set-Cookie',
    serializeCookie(SESSION_COOKIE, token, { maxAgeSeconds: SESSION_TTL_MS / 1000, secure: isSecureRequest(req, env) }),
  )
  return { tokenHash }
}

export function clearSessionCookie(req, res, env) {
  res.setHeader('Set-Cookie', serializeCookie(SESSION_COOKIE, '', { maxAgeSeconds: 0, secure: isSecureRequest(req, env) }))
}

export function readSession(req, store) {
  const token = parseCookies(req)[SESSION_COOKIE]
  if (!token) return null
  const tokenHash = hashSessionToken(token)
  const session = store.findSession(tokenHash)
  if (!session) return null
  const user = store.findUserById(session.userId)
  if (!user) return null
  return { user, tokenHash }
}

export function requireUser(req, store) {
  const session = readSession(req, store)
  if (!session) throw new HttpError(401, 'unauthenticated', 'Please sign in to continue.')
  return session
}

export async function handleRegister(req, res, { env, store }) {
  const body = await readJsonBody(req)
  const values = validateRegistration(body)
  if (store.findUserByEmail(values.email)) {
    throw new HttpError(409, 'email_taken', 'An account already exists with this email address.', {
      email: 'An account already exists with this email address.',
    })
  }
  const user = {
    id: randomUUID(),
    fullName: values.fullName,
    email: values.email,
    phone: values.phone,
    country: values.country,
    city: values.city,
    areaCode: values.areaCode,
    address: values.address,
    ...hashPassword(values.password),
    createdAt: new Date().toISOString(),
  }
  store.createUser(user)
  createSessionCookie(req, res, store, user, env)
  sendJson(res, 201, { user: publicUser(user) })
}

export async function handleLogin(req, res, { env, store }) {
  const body = await readJsonBody(req)
  const values = validateLogin(body)
  const user = store.findUserByEmail(values.email)
  if (!user || !verifyPassword(values.password, user)) {
    throw new HttpError(401, 'invalid_credentials', 'Incorrect email or password.')
  }
  createSessionCookie(req, res, store, user, env)
  sendJson(res, 200, { user: publicUser(user) })
}

export async function handleLogout(req, res, { env, store }) {
  const token = parseCookies(req)[SESSION_COOKIE]
  if (token) store.deleteSession(hashSessionToken(token))
  clearSessionCookie(req, res, env)
  sendJson(res, 200, { ok: true })
}

export async function handleMe(req, res, { store }) {
  const session = readSession(req, store)
  sendJson(res, 200, { user: publicUser(session?.user ?? null) })
}

export async function handleUpdateProfile(req, res, { store }) {
  const { user } = requireUser(req, store)
  const body = await readJsonBody(req)
  const values = validateProfileUpdate(body)
  const updated = store.updateUser(user.id, values)
  sendJson(res, 200, { user: publicUser(updated) })
}

export async function handleForgotPassword(req, res) {
  const body = await readJsonBody(req)
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'validation_error', 'Enter a valid email address.', { email: 'Enter a valid email address.' })
  }
  throw new HttpError(
    501,
    'password_reset_unavailable',
    'Password reset by email is not configured on this server yet. Contact the site administrator to regain access to your account.',
  )
}
