import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class BeEspectroService {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //   'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/beEspectro',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/beEspectro',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    // Interceptor: injeta Authorization (token) ou X-User-Email
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token')
      const email =
        localStorage.getItem('userEmail') || localStorage.getItem('email') || 'dev@teste.com'

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      } else if (email) {
        config.headers['X-User-Email'] = email
      }
      return config
    })
  }

  // Helper: normaliza 404 para lista vazia (mantém shape { data: [] })
  async _returnEmptyOn404(promise) {
    try {
      const res = await promise
      return res
    } catch (err) {
      if (err?.response?.status === 404) {
        return { data: [] }
      }
      throw err
    }
  }

  // ---------------- 2FA ----------------
  async Login2FA(payload) {
    return this.api.post('/beEspectro/Login2FA', payload)
  }

  async SendTwoFactorCode(payload) {
    return this.api.post('/beEspectro/SendTwoFactorCode', payload)
  }

  async VerifyTwoFactorCode(payload) {
    return this.api.post('/beEspectro/VerifyTwoFactorCode', payload)
  }

  // ---------------- USUÁRIO ----------------
  async createUser(userData) {
    return this.api.post('/beEspectro/CreateUser', userData)
  }

  async getUser(email) {
    return this.api.get(`/beEspectro/GetUser/${email}`)
  }

  async login(loginData) {
    return this.api.post(`/beEspectro/Login`, loginData)
  }

  async ForgotPassword(Data) {
    return this.api.post(`/beEspectro/ForgotPassword`, Data)
  }

  async VerifyCode(Data) {
    return this.api.post(`/beEspectro/VerifyCode`, Data)
  }

  async CreateMyCircle(UserEmail, data) {
    return this.api.post(`/beEspectro/CreateMyCircle/${UserEmail}`, data)
  }

  async GetMyCircle(UserEmail) {
    return this.api.get(`/beEspectro/GetMyCircle/${UserEmail}`)
  }

  async searchUsers(searchTerm) {
    return this.api.get('/beEspectro/SearchUsers', { params: { searchTerm } })
  }

  async updateUser(Email, userData) {
    return this.api.put(`/beEspectro/UpdateUser/${Email}`, userData)
  }

  // ---------------- PESQUISAS ----------------
  async CreateSearch(search) {
    return this.api.post(`/beEspectro/CreateSearch`, search)
  }

  async GetApprovedSearches() {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetApprovedSearches`))
  }

  async GetSearch(Id) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetSearch/${Id}`))
  }

  async GetAllSearchesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllSearchesByUser/${Email}`))
  }

  async GetWaitingAprovationSearches() {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetWaitingAprovationSearches`))
  }

  async UpdateSearch(Id, search) {
    return this.api.put(`/beEspectro/UpdateSearch/${Id}`, search)
  }

  async SendStatusChangeNotification(search) {
    return this.api.post(`/beEspectro/SendStatusChangeNotification`, search)
  }

  // ---------------- EVENTOS ----------------
  async CreateEvent(event) {
    return this.api.post(`/beEspectro/CreateEvent`, event)
  }

  async UpdateEvent(Id, event) {
    return this.api.put(`/beEspectro/UpdateEvent/${Id}`, event)
  }

  async GetEvent(Id) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetEvent/${Id}`))
  }

  async GetAllEvents() {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllEvents`))
  }

  async GetAllEventsByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllEventsByUser/${Email}`))
  }

  // ---------------- INFORMATIVOS ----------------
  async CreateInformative(informative) {
    return this.api.post(`/beEspectro/CreateInformative`, informative)
  }

  async UpdateInformative(Id, informative) {
    return this.api.put(`/beEspectro/UpdateInformative/${Id}`, informative)
  }

  async GetInformative(Id) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetInformative/${Id}`))
  }

  async GetApprovedInformative() {
    // tenta singular e plural
    try {
      return await this.api.get(`/beEspectro/GetApprovedInformative`)
    } catch (err) {
      if (err?.response?.status === 404) {
        return this._returnEmptyOn404(this.api.get(`/beEspectro/GetApprovedInformatives`))
      }
      throw err
    }
  }

  async GetWaitingAprovationInformatives() {
    try {
      return await this.api.get(`/beEspectro/GetWaitingAprovationInformatives`)
    } catch (err) {
      if (err?.response?.status === 404) {
        return this._returnEmptyOn404(this.api.get(`/beEspectro/GetWaitingAprovationInformative`))
      }
      throw err
    }
  }

  async GetAllInformativesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllInformativesByUser/${Email}`))
  }

  async
  SendStatusChangeNotificationInformative(informative) {
    return this.api.post(`/beEspectro/SendStatusChangeNotificationInformative`, informative)
  }

  // ---------------- TRATAMENTOS ----------------
  async CreateTreatment(treatment) {
    return this.api.post(`/beEspectro/CreateTreatment`, treatment)
  }

  async UpdateTreatment(Id, treatment) {
    return this.api.put(`/beEspectro/UpdateTreatment/${Id}`, treatment)
  }

  async GetTreatment(Id) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetTreatment/${Id}`))
  }

  async GetAllTreatments() {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllTreatments`))
  }

  // ---------------- NOTÍCIAS ----------------
  async CreateNotice(notice) {
    return this.api.post('/beEspectro/CreateNotice', notice)
  }

  async UpdateNotice(Id, notice) {
    return this.api.put(`/beEspectro/UpdateNotice/${Id}`, notice)
  }

  async GetNotice(Id) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetNotice/${Id}`))
  }

  async GetAllNoticies() {
    return this._returnEmptyOn404(this.api.get('/beEspectro/GetAllNoticies'))
  }

  async GetAllNoticiesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllNoticiesByUser/${Email}`))
  }
  async GetApprovedNoticies() {
    return this._returnEmptyOn404(this.api.get('/beEspectro/GetApprovedNoticies'))
  }

  async GetPendentNotices() {
    return this._returnEmptyOn404(this.api.get('/beEspectro/GetPendentNotices'))
  }

  async GetReportedNotices() {
    return this._returnEmptyOn404(this.api.get('/beEspectro/GetReportedNotices'))
  }

  async ResolveNoticeReport(Id, payload) {
    try {
      await Promise.resolve({ Id, payload }) // placeholder
      return { data: { ok: true } }
    } catch (err) {
      if (err?.response?.status === 404) return { data: { ok: true } }
      throw err
    }
  }

  async ApproveNotice(Id, moderador) {
    return this.api.put(`/beEspectro/ApproveNotice/${Id}`, moderador)
  }

  async RejectNotice(Id, motivo) {
    return this.api.put(`/beEspectro/RejectNotice/${Id}`, motivo)
  }

  async DeleteNotice(Id) {
    return this.api.put(`/beEspectro/DeleteNotice/${Id}`)
  }

  // ---------------- ROTINAS ----------------
  async CreateRoutine(routine) {
    return this.api.post(`/beEspectro/CreateRoutine`, routine)
  }

  async UpdateRoutine(Id, routine) {
    return this.api.put(`/beEspectro/UpdateRoutine/${Id}`, routine)
  }

  async GetRoutine(Id) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetRoutine/${Id}`))
  }

  async GetAllRoutines() {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllRoutines`))
  }

  async GetAllRoutinesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/beEspectro/GetAllRoutinesByUser/${Email}`))
  }

  async DeleteRoutine(Id) {
    return this.api.delete(`/beEspectro/DeleteRoutine/${Id}`)
  }
}

export default new BeEspectroService()
