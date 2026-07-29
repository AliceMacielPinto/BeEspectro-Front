import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
const API_BASE_URL = API_LOCAL
//'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api'
//'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api'

console.log('📘 API Base URL:', API_BASE_URL)

// ----------------- LISTAGENS -----------------
class EducationService {
  /**
✅
 Todos os conteúdos aprovados (artigos, cursos, vídeos, eventos etc.) */
  GetApprovedEducations(userEmail = null) {
    console.log(' 📡 Buscando conteúdos aprovados...')
    return axios
      .get(`${API_BASE_URL}/Education/GetApprovedEducations`, { params: { userEmail } })
      .then((res) => {
        console.log(' ✅ GetApprovedEducations OK:', res.data?.length || 0)
        return res
      })
      .catch((err) => {
        console.error(' ❌ Erro em GetApprovedEducations:', err.response?.data || err.message)
        throw err
      })
  }

  /**
✅
 Artigos aprovados (para Biblioteca) */
  GetArticles(userEmail = null) {
    console.log(' 📚 Buscando artigos aprovados...')
    return axios
      .get(`${API_BASE_URL}/Education/GetApprovedEducations`, { params: { userEmail } })
      .then((res) => {
        const onlyArticles = (res.data || []).filter((c) => c.contentType === 'Artigo')
        console.log(' ✅ Artigos carregados:', onlyArticles.length)
        return { ...res, data: onlyArticles }
      })
      .catch((err) => {
        console.error(' ❌ Erro em GetArticles:', err.response?.data || err.message)
        throw err
      })
  }

  /**
✅
 Cursos aprovados (com suporte a progresso e filtro por nome) */
  GetCourses(courseName = null, userEmail = null) {
    const params = {}
    if (courseName) params.courseName = courseName
    if (userEmail) params.userEmail = userEmail

    const fullUrl = `${API_BASE_URL}/Education/GetCourses`
    console.log(' 🎓 Chamando endpoint de cursos:', fullUrl, params)

    return axios
      .get(fullUrl, { params })
      .then((res) => {
        console.log(' ✅ GetCourses OK:', res.data?.length || 0)
        return res
      })
      .catch((err) => {
        console.error(' ❌ Erro em GetCourses:', err.response?.data || err.message)
        throw err
      })
  }

  /**
✅
 Próximos eventos */
  GetUpcomingEducations() {
    console.log(' 📅 Buscando próximos eventos...')
    return axios
      .get(`${API_BASE_URL}/Education/GetUpcomingEducations`)
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em GetUpcomingEducations:', err.response?.data || err.message)
        throw err
      })
  }

  /**
�
�
 Pendentes */
  GetPendingEducations() {
    console.log(' 📡 Buscando conteúdos pendentes...')
    return axios
      .get(`${API_BASE_URL}/Education/GetPendingEducations`)
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em GetPendingEducations:', err.response?.data || err.message)
        throw err
      })
  }

  /**
�
�
 Exclusões pendentes */
  GetDeletionPendingEducations() {
    console.log(' 🗑 Buscando conteúdos com exclusão pendente...')
    return axios
      .get(`${API_BASE_URL}/Education/GetDeletionPendingEducations`)
      .then((res) => res)
      .catch((err) => {
        console.error(
          ' ❌ Erro em GetDeletionPendingEducations:',
          err.response?.data || err.message,
        )
        throw err
      })
  }

  /**
�
�
 Rejeitados */
  GetRejectedEducations() {
    console.log(' 📡 Buscando conteúdos rejeitados...')
    return axios
      .get(`${API_BASE_URL}/Education/GetRejectedEducations`)
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em GetRejectedEducations:', err.response?.data || err.message)
        throw err
      })
  }

  /**
�
�
 Busca por termo */
  SearchEducations(query) {
    console.log(' 🔍 Buscando por termo:', query)
    return axios
      .get(`${API_BASE_URL}/Education/SearchEducations`, { params: { query } })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em SearchEducations:', err.response?.data || err.message)
        throw err
      })
  }

  /**
�
�
 Busca individual (com progresso e avaliações do usuário) */
  GetEducation(id, userEmail = null) {
    console.log(`
 📘
 Buscando conteúdo ID ${id}`)
    return axios
      .get(`${API_BASE_URL}/Education/GetEducation/${id}`, { params: { userEmail } })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em GetEducation:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- FAVORITOS -----------------
  ToggleEducationFavorite(contentId, userEmail) {
    console.log(`
 ⭐
 Alternando favorito ID ${contentId}`)
    return axios
      .post(`${API_BASE_URL}/Education/ToggleEducationFavorite/${contentId}`, null, {
        params: { userEmail },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em ToggleEducationFavorite:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- PROGRESSO -----------------
  MarkEducationProgress(contentId, userEmail, isRead = true, progressLevel = 0.0) {
    console.log(`
 📈
 Marcando progresso ${contentId}: ${progressLevel}`)
    return axios
      .post(`${API_BASE_URL}/Education/MarkEducationProgress/${contentId}`, null, {
        params: { userEmail, isRead, progressLevel },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em MarkEducationProgress:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- AVALIAÇÃO -----------------
  RateEducation(contentId, req) {
    console.log(
      `
 📝
 Avaliando conteúdo ${contentId}:`,
      req,
    )
    return axios
      .post(`${API_BASE_URL}/Education/RateEducation/${contentId}`, req, {
        headers: { 'Content-Type': 'application/json' },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em RateEducation:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- CERTIFICADOS -----------------
  GetCertificatesByUser(userEmail) {
    console.log(`
 🎓
 Buscando certificados de ${userEmail}`)
    return axios
      .get(`${API_BASE_URL}/Education/GetCertificatesByUser`, { params: { userEmail } })
      .then((res) => res)
      .catch((err) => {
        console.error(' Erro em GetCertificatesByUser:', err.response?.data || err.message)
        throw err
      })
  }

  GenerateCertificate(contentId, userEmail) {
    console.log(` 📜 Gerando certificado para ${userEmail} (${contentId})`)
    return axios
      .post(`${API_BASE_URL}/Education/GenerateCertificate/${contentId}`, null, {
        params: { userEmail },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em GenerateCertificate:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- CRIAÇÃO -----------------
  CreateEducation(data) {
    const isFormData = data instanceof FormData
    console.log(' 🆕 Criando conteúdo (FormData:', isFormData, ')')
    return axios
      .post(`${API_BASE_URL}/Education/CreateEducation`, data, {
        headers: { 'Content-Type': isFormData ? 'multipart/form-data' : 'application/json' },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em CreateEducation:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- ATUALIZAÇÃO -----------------
  /**
✏
 Atualiza SEMPRE enviando userEmail (toda edição volta para moderação no back) */
  UpdateEducation(id, data, userEmail) {
    const isFormData = data instanceof FormData
    console.log(' ✏ Atualizando conteúdo ID', id)
    return axios
      .put(`${API_BASE_URL}/Education/UpdateEducation/${id}`, data, {
        headers: { 'Content-Type': isFormData ? 'multipart/form-data' : 'application/json' },
        params: { userEmail }, // ✅ obrigatório para o back validar autor e reenviar para moderação
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em UpdateEducation:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- EXCLUSÃO -----------------
  /**
�
�
 Solicitar exclusão (envia para moderação) */
  RequestDeleteEducation(id, userEmail) {
    console.log(`
 🗑
 Solicitando exclusão de conteúdo ${id} por ${userEmail}`)
    return axios
      .put(`${API_BASE_URL}/Education/RequestDelete/${id}`, JSON.stringify(userEmail), {
        headers: { 'Content-Type': 'application/json' },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em RequestDeleteEducation:', err.response?.data || err.message)
        throw err
      })
  }

  /**
❌
 Exclusão confirmada (executada pela moderação) */
  DeleteEducation(id) {
    console.log(` 🗑 Removendo conteúdo ID ${id}`)
    return axios
      .delete(`${API_BASE_URL}/Education/DeleteEducation/${id}`)
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em DeleteEducation:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- MODERAÇÃO -----------------
  ApproveEducation(id, moderatorEmail) {
    console.log(`
 ✅
 Aprovando conteúdo ${id}`)
    return axios
      .put(`${API_BASE_URL}/Education/ApproveEducation/${id}`, JSON.stringify(moderatorEmail), {
        headers: { 'Content-Type': 'application/json' },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em ApproveEducation:', err.response?.data || err.message)
        throw err
      })
  }

  RejectEducation(id, req) {
    console.log(`
 🚫
 Rejeitando conteúdo ${id}`)
    return axios
      .put(`${API_BASE_URL}/Education/RejectEducation/${id}`, JSON.stringify(req), {
        headers: { 'Content-Type': 'application/json' },
      })
      .then((res) => res)
      .catch((err) => {
        console.error(' ❌ Erro em RejectEducation:', err.response?.data || err.message)
        throw err
      })
  }
}

export default new EducationService()
