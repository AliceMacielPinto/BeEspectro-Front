import axios from 'axios'

class ForumService {
  constructor() {
    this.api = axios.create({
      baseURL: 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/forum',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/forum',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // ---------------------------
  // CATEGORIAS
  // ---------------------------
  async GetCategories() {
    const response = await this.api.get('/categories')
    return response.data // <-- importante
  }

  // ---------------------------
  // TÓPICOS (threads)
  // ---------------------------
  async GetThreads(params) {
    // { categoryId, page, pageSize, search }
    return this.api.get('/threads', { params })
  }

  async CreateThread(thread) {
    // { categoryId, title, firstPostContent, tags }
    return this.api.post('/threads', thread)
  }

  async IncreaseView(threadId) {
    return this.api.post(`/threads/${threadId}/view`)
  }

  async ToggleSubscribe(threadId) {
    return this.api.post(`/threads/${threadId}/subscribe`)
  }

  // ---------------------------
  // POSTS
  // ---------------------------
  async GetPosts({ threadId, page = 1, pageSize = 20, includeHidden = false }) {
    return this.api.get(`/threads/${threadId}/posts`, {
      params: { page, pageSize, includeHidden },
    })
  }

  async CreatePost(post) {
    // { threadId, content }
    return this.api.post('/posts', post)
  }

  async React(postId, type) {
    return this.api.post(`/posts/${postId}/react/${type}`)
  }

  async ToggleLike(postId) {
    return this.api.post(`/posts/${postId}/like`)
  }

  async Report(postId, report) {
    // { reason, details }
    return this.api.post(`/posts/${postId}/report`, report)
  }

  async UploadAttachment(postId, file) {
    const formData = new FormData()
    formData.append('file', file)

    return this.api.post(`/posts/${postId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ---------------------------
  // MODERAÇÃO (ADMIN)
  // ---------------------------
  async GetReportedPosts() {
    return this.api.get('/reports')
  }

  async ResolveReport(postId, resolution) {
    // { decision, moderator, note }
    return this.api.post(`/posts/${postId}/report/resolve`, resolution)
  }

  async GetRemovedByModeration() {
    return this.api.get('/moderation/removed')
  }

  async GetKeptByModeration() {
    return this.api.get('/moderation/kept')
  }
}

// ✅ exatamente igual ao padrão ESPECTRO
export default new ForumService()
