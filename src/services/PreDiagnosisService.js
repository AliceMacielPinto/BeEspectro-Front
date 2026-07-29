import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
const API_BASE_URL = API_LOCAL
//'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api'
//'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api'

console.log('🧩 API Base URL (Pré-Diagnóstico):', API_BASE_URL)

/**
 * Auth:
 * - Se houver JWT válido em localStorage.token -> Authorization: Bearer ...
 * - Caso contrário, se vier userEmail -> X-User-Email (fallback dev)
 * Regras de validade de JWT: string com 3 partes (a.b.c) e não estar em valores “lixo”.
 */
function authConfig(userEmail) {
  const headers = {}
  const raw = localStorage.getItem('token')

  const badValues = [null, '', 'undefined', 'null', 'true']
  const isLikelyJwt = raw && typeof raw === 'string' && raw.split('.').length === 3
  const hasValidToken = isLikelyJwt && !badValues.includes(raw)

  if (hasValidToken) {
    headers.Authorization = `Bearer ${raw}`
  } else {
    // limpa token inválido para não vazar em outras chamadas
    if (raw && !hasValidToken) localStorage.removeItem('token')
    if (userEmail) headers['X-User-Email'] = userEmail
  }
  return { headers }
}

class PreDiagnosisService {
  // ----------------- PERGUNTAS -----------------
  /** Carrega perguntas do formulário (default: mchat-rf pt-BR) */
  GetQuestions(formKey = 'mchat-rf', locale = 'pt-BR') {
    const params = { formKey, locale }
    console.log('📥 Buscando perguntas...', params)
    return axios
      .get(`${API_BASE_URL}/PreDiagnosis/questions`, { params })
      .then((res) => {
        console.log('✅ GetQuestions OK:', res.data?.length || 0)
        return res
      })
      .catch((err) => {
        console.error('❌ Erro em GetQuestions:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- CONSENTIMENTO -----------------
  /** Salva consentimento (requer usuário autenticado ou X-User-Email) */
  SaveConsent(
    {
      formKey = 'mchat-rf',
      locale = 'pt-BR',
      acceptedPrivacy = true,
      agreedShareWithCircle = false,
    } = {},
    userEmail = null,
  ) {
    const payload = { formKey, locale, acceptedPrivacy, agreedShareWithCircle }
    console.log('📝 Salvando consentimento...', payload)
    return axios
      .post(`${API_BASE_URL}/PreDiagnosis/consent`, payload, authConfig(userEmail))
      .then((res) => res)
      .catch((err) => {
        console.error('❌ Erro em SaveConsent:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- SUBMISSÃO -----------------
  /**
   * Envia respostas do teste
   * answers: [{ questionId: number, value: "SIM" | "NAO" }]
   */
  Submit(answers, { formKey = 'mchat-rf', locale = 'pt-BR', userEmail = null } = {}) {
    const params = { formKey, locale }
    console.log('🚀 Enviando submissão...', { total: answers?.length || 0, ...params })
    return axios
      .post(
        `${API_BASE_URL}/PreDiagnosis/submit`,
        { answers },
        { params, ...authConfig(userEmail) },
      )
      .then((res) => {
        console.log('✅ Submit OK:', {
          id: res.data?.id,
          score: res.data?.score,
          level: res.data?.level,
        })
        return res
      })
      .catch((err) => {
        console.error('❌ Erro em Submit:', err.response?.data || err.message)
        throw err
      })
  }

  // ----------------- HISTÓRICO -----------------
  /** Lista submissões (requer auth) */
  GetMySubmissions(userEmail = null) {
    console.log('🗂️ Buscando histórico do usuário...')
    return axios
      .get(`${API_BASE_URL}/PreDiagnosis/my`, authConfig(userEmail))
      .then((res) => res)
      .catch((err) => {
        console.error('❌ Erro em GetMySubmissions:', err.response?.data || err.message)
        throw err
      })
  }

  /** Última submissão do usuário (requer auth) */
  GetMyLatest(userEmail = null) {
    console.log('🕒 Buscando última submissão...')
    return axios
      .get(`${API_BASE_URL}/PreDiagnosis/my/latest`, authConfig(userEmail))
      .then((res) => res)
      .catch((err) => {
        console.error('❌ Erro em GetMyLatest:', err.response?.data || err.message)
        throw err
      })
  }

  /** Busca submissão específica (requer auth) */
  GetMySubmissionById(id, userEmail = null) {
    console.log(`🔎 Buscando submissão ${id}...`)
    return axios
      .get(`${API_BASE_URL}/PreDiagnosis/my/${id}`, authConfig(userEmail))
      .then((res) => res)
      .catch((err) => {
        console.error('❌ Erro em GetMySubmissionById:', err.response?.data || err.message)
        throw err
      })
  }

  /** Exclui submissão do usuário (requer auth) */
  DeleteMySubmission(id, userEmail = null) {
    console.log(`🗑️ Excluindo submissão ${id}...`)
    return axios
      .delete(`${API_BASE_URL}/PreDiagnosis/my/${id}`, authConfig(userEmail))
      .then((res) => res)
      .catch((err) => {
        console.error('❌ Erro em DeleteMySubmission:', err.response?.data || err.message)
        throw err
      })
  }

  // --------------- (Opcional Admin) Seed/Bulk ---------------
  /** Upsert em lote de perguntas (admin) */
  UpsertQuestionsBulk(payloadArrayOrWrapper, adminToken = null) {
    console.log('⚙️ UpsertQuestionsBulk...')
    const headers = adminToken ? { headers: { Authorization: `Bearer ${adminToken}` } } : {}
    return axios
      .post(`${API_BASE_URL}/PreDiagnosis/questions/bulk`, payloadArrayOrWrapper, headers)
      .then((res) => res)
      .catch((err) => {
        console.error('❌ Erro em UpsertQuestionsBulk:', err.response?.data || err.message)
        throw err
      })
  }
}

export default new PreDiagnosisService()
