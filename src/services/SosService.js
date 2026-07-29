import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,

const ALLOWED_CHANNELS = ['email', 'call']

function normalizeChannel(v) {
  const raw = String(v || 'email')
    .trim()
    .toLowerCase()
  if (raw === 'ligacao' || raw === 'ligação') return 'call'
  if (ALLOWED_CHANNELS.includes(raw)) return raw
  return 'email'
}

class SosService {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      // 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Sos',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Sos',
      headers: { 'Content-Type': 'application/json' },
    })

    this.api.interceptors.request.use((config) => {
      const raw = localStorage.getItem('auth')
      const auth = raw ? JSON.parse(raw) : null

      const token = auth?.token || localStorage.getItem('token')
      const email =
        auth?.user?.email || localStorage.getItem('userEmail') || localStorage.getItem('email')

      if (token) config.headers.Authorization = `Bearer ${token}`
      if (email) config.headers['X-User-Email'] = String(email).trim().toLowerCase()
      return config
    })
  }

  // ---- Profile ----
  getProfile() {
    return this.api.get('/Sos/profile')
  }
  updateProfile(data) {
    return this.api.put('/Sos/profile', data)
  }

  // ---- Contacts ----
  getContacts() {
    return this.api.get('/Sos/contacts')
  }

  createContact(data) {
    const payload = { ...data }
    payload.preferredChannel = normalizeChannel(payload.preferredChannel)

    // opcional: validação rápida no cliente
    if (payload.preferredChannel === 'email' && !payload.email) {
      return Promise.reject(new Error('Informe um e-mail para o canal E-mail.'))
    }
    if (payload.preferredChannel === 'call' && !payload.phone) {
      return Promise.reject(new Error('Informe um telefone para o canal Ligação.'))
    }

    return this.api.post('/Sos/contacts', payload)
  }

  updateContact(id, data) {
    const payload = { ...data }
    if (payload.preferredChannel != null) {
      payload.preferredChannel = normalizeChannel(payload.preferredChannel)
    }

    // opcional: mesmas validações
    if (payload.preferredChannel === 'email' && payload.email === '') {
      return Promise.reject(new Error('Informe um e-mail para o canal E-mail.'))
    }
    if (payload.preferredChannel === 'call' && payload.phone === '') {
      return Promise.reject(new Error('Informe um telefone para o canal Ligação.'))
    }

    return this.api.put(`/Sos/contacts/${encodeURIComponent(id)}`, payload)
  }

  deleteContact(id) {
    return this.api.delete(`/Sos/contacts/${encodeURIComponent(id)}`)
  }

  // ---- Circle ----
  getCircleCandidates() {
    return this.api.get('/Sos/circle/candidates')
  }

  importFromCircle(payload /* { ids: number[], ... } */) {
    const body = { ...payload }

    // força canal padrão aceito
    body.DefaultChannel = 'email'
    if (body.defaultChannel != null) {
      body.DefaultChannel = normalizeChannel(body.defaultChannel) // aceita aliases
    }

    // se o back usa outro nome de prop, garantimos o correto:
    if (body.defaultChannel) delete body.defaultChannel

    return this.api.post('/Sos/contacts/import-from-circle', body)
  }

  // ---- Alert / History ----
  triggerAlert(data) {
    return this.api.post('/Sos/trigger', data)
  }
  getHistory(params = {}) {
    return this.api.get('/Sos/history', { params })
  }
  getAlertDetail(id) {
    return this.api.get(`/Sos/history/${encodeURIComponent(id)}`)
  }
}

export default new SosService()
