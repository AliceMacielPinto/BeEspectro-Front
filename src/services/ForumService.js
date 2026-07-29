import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
// ===================== BASE URL =====================
const API_BASE_URL = API_LOCAL
//'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api'

// ===================== AUTENTICAÇÃO =====================
function getAuthHeaders() {
  const token =
    localStorage.getItem('token') ||
    localStorage.getItem('access_token') ||
    localStorage.getItem('jwt')

  const email = (
    localStorage.getItem('userEmail') ||
    localStorage.getItem('email') ||
    'dev@teste.com'
  )
    .toLowerCase()
    .trim()

  const h = { 'X-User-Email': email }
  if (token) h.Authorization = `Bearer ${token}`
  return h
}

// ===================== HTTP CLIENT =====================
const http = axios.create({
  baseURL: API_BASE_URL + '/Forum',
  headers: { 'Cache-Control': 'no-cache' },
})

// ===================== HELPERS =====================
async function get(url, params) {
  try {
    const { data } = await http.get(url, { params, headers: getAuthHeaders() })
    return data
  } catch (err) {
    const status = err?.response?.status
    const detail = err?.response?.data || err?.message
    console.warn('[ForumService] GET falhou:', url, 'status:', status, 'detalhe:', detail)
    throw err
  }
}

async function post(url, body, extraHeaders = {}) {
  try {
    const { data } = await http.post(url, body, {
      headers: { ...getAuthHeaders(), ...extraHeaders },
    })
    return data
  } catch (err) {
    const status = err?.response?.status
    const detail = err?.response?.data || err?.message
    console.warn('[ForumService] POST falhou:', url, 'status:', status, 'detalhe:', detail)
    throw err
  }
}

// ===================== EXPORT =====================
export const ForumService = {
  // ---------- Categorias ----------
  async getCategories() {
    return get('/categories')
  },

  // ---------- Threads ----------
  async getThreads({ categoryId, page = 1, pageSize = 20, search = '' }) {
    return get('/threads', { categoryId, page, pageSize, search })
  },

  async createThread({ categoryId, title, firstPostContent, tags }) {
    return post('/threads', { categoryId, title, firstPostContent, tags })
  },

  async increaseView(threadId) {
    return post(`/threads/${threadId}/view`, {})
  },

  async toggleSubscribe(threadId) {
    return post(`/threads/${threadId}/subscribe`, {})
  },

  async isSubscribed(threadId) {
    return get(`/threads/${threadId}/subscription`)
  },

  // ---------- Posts ----------
  async getPosts({ threadId, page = 1, pageSize = 20, includeHidden = false }) {
    return get(`/threads/${threadId}/posts`, { page, pageSize, includeHidden })
  },

  async createPost({ threadId, content }) {
    return post('/posts', { threadId, content })
  },

  async react(postId, type) {
    return post(`/posts/${postId}/react/${type}`, {})
  },

  async toggleLike(postId) {
    return post(`/posts/${postId}/like`, {})
  },

  async report(postId, { reason = 'inadequado', details = '' } = {}) {
    return post(
      `/posts/${postId}/report`,
      { reason, details },
      { 'Content-Type': 'application/json' },
    )
  },

  async uploadAttachment(postId, file) {
    const form = new FormData()
    form.append('file', file)
    return post(`/posts/${postId}/attachments`, form, {
      'Content-Type': 'multipart/form-data',
    })
  },

  // ---------- Notificações ----------
  async getNotifications(limit = 20) {
    return get('/notifications', { limit, ts: Date.now() })
  },

  // Marca um tópico como visitado/lido
  async markVisited(threadId) {
    return post(`/threads/${threadId}/visit`, {})
  },

  // Marca todos os tópicos relevantes como lidos
  async markAllSeen() {
    return post('/notifications/mark-all-seen', {})
  },

  // ---------- Moderação ----------
  async getReportedPosts() {
    return get('/reports', { ts: Date.now() })
  },

  async resolveReport(postId, { decision, moderator, note } = {}) {
    return post(
      `/posts/${postId}/report/resolve`,
      { decision, moderator, note },
      { 'Content-Type': 'application/json' },
    )
  },

  async getRemovedByModeration() {
    return get('/moderation/removed', { ts: Date.now() })
  },

  async getKeptByModeration() {
    return get('/moderation/kept', { ts: Date.now() })
  },
}
