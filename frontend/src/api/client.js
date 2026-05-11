import axios from 'axios'

/**
 * Dev: Vite proxies /api → Flask (see vite.config.js).
 * Prod: set VITE_API_BASE_URL (e.g. http://127.0.0.1:5000) or defaults below.
 */
function apiBase() {
  const fromEnv = import.meta.env.VITE_API_BASE_URL
  if (fromEnv) return String(fromEnv).replace(/\/$/, '')
  if (import.meta.env.DEV) return '/api'
  return 'http://127.0.0.1:5000'
}

export const api = axios.create({
  baseURL: apiBase(),
  timeout: 120000,
  headers: { 'Content-Type': 'application/json' },
})

export async function fetchHealth() {
  const { data } = await api.get('/health')
  return data
}

export async function fetchRandomExample() {
  const { data } = await api.get('/get_example')
  return data
}

/**
 * @param {string} question
 * @param {string} [dbId] – Spider db_id for schema-aware generation
 */
export async function predictSql(question, dbId) {
  const body = { question }
  if (dbId) body.db_id = dbId
  const { data } = await api.post('/predict', body)
  return data
}
