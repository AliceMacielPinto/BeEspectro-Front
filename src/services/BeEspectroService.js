import axios from 'axios'

class BeEspectroService {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/beEspectro',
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
    return this.api.post('/Login2FA', payload)
  }

  async SendTwoFactorCode(payload) {
    return this.api.post('/SendTwoFactorCode', payload)
  }

  async VerifyTwoFactorCode(payload) {
    return this.api.post('/VerifyTwoFactorCode', payload)
  }

  // ---------------- USUÁRIO ----------------
  async createUser(userData) {
    return this.api.post('/CreateUser', userData)
  }

  async getUser(email) {
    return this.api.get(`/GetUser/${email}`)
  }

  async login(loginData) {
    return this.api.post(`/Login`, loginData)
  }

  async ForgotPassword(Data) {
    return this.api.post(`/ForgotPassword`, Data)
  }

  async VerifyCode(Data) {
    return this.api.post(`/VerifyCode`, Data)
  }

  async CreateMyCircle(UserEmail, data) {
    return this.api.post(`/CreateMyCircle/${UserEmail}`, data)
  }

  async GetMyCircle(UserEmail) {
    return this.api.get(`/GetMyCircle/${UserEmail}`)
  }

  async searchUsers(searchTerm) {
    return this.api.get('/SearchUsers', { params: { searchTerm } })
  }

  async updateUser(Email, userData) {
    return this.api.put(`/UpdateUser/${Email}`, userData)
  }

  // ---------------- PESQUISAS ----------------
  async CreateSearch(search) {
    return this.api.post(`/CreateSearch`, search)
  }

  async GetApprovedSearches() {
    return this._returnEmptyOn404(this.api.get(`/GetApprovedSearches`))
  }

  async GetSearch(Id) {
    return this._returnEmptyOn404(this.api.get(`/GetSearch/${Id}`))
  }

  async GetAllSearchesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/GetAllSearchesByUser/${Email}`))
  }

  async GetWaitingAprovationSearches() {
    return this._returnEmptyOn404(this.api.get(`/GetWaitingAprovationSearches`))
  }

  async UpdateSearch(Id, search) {
    return this.api.put(`/UpdateSearch/${Id}`, search)
  }

  async SendStatusChangeNotification(search) {
    return this.api.post(`/SendStatusChangeNotification`, search)
  }

  // ---------------- EVENTOS ----------------
  async CreateEvent(event) {
    return this.api.post(`/CreateEvent`, event)
  }

  async UpdateEvent(Id, event) {
    return this.api.put(`/UpdateEvent/${Id}`, event)
  }

  async GetEvent(Id) {
    return this._returnEmptyOn404(this.api.get(`/GetEvent/${Id}`))
  }

  async GetAllEvents() {
    return this._returnEmptyOn404(this.api.get(`/GetAllEvents`))
  }

  async GetAllEventsByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/GetAllEventsByUser/${Email}`))
  }

  // ---------------- INFORMATIVOS ----------------
  async CreateInformative(informative) {
    return this.api.post(`/CreateInformative`, informative)
  }

  async UpdateInformative(Id, informative) {
    return this.api.put(`/UpdateInformative/${Id}`, informative)
  }

  async GetInformative(Id) {
    return this._returnEmptyOn404(this.api.get(`/GetInformative/${Id}`))
  }

  async GetApprovedInformative() {
    // tenta singular e plural
    try {
      return await this.api.get(`/GetApprovedInformative`)
    } catch (err) {
      if (err?.response?.status === 404) {
        return this._returnEmptyOn404(this.api.get(`/GetApprovedInformatives`))
      }
      throw err
    }
  }

  async GetWaitingAprovationInformatives() {
    try {
      return await this.api.get(`/GetWaitingAprovationInformatives`)
    } catch (err) {
      if (err?.response?.status === 404) {
        return this._returnEmptyOn404(this.api.get(`/GetWaitingAprovationInformative`))
      }
      throw err
    }
  }

  async GetAllInformativesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/GetAllInformativesByUser/${Email}`))
  }

  async
  SendStatusChangeNotificationInformative(informative) {
    return this.api.post(`/SendStatusChangeNotificationInformative`, informative)
  }

  // ---------------- TRATAMENTOS ----------------
  async CreateTreatment(treatment) {
    return this.api.post(`/CreateTreatment`, treatment)
  }

  async UpdateTreatment(Id, treatment) {
    return this.api.put(`/UpdateTreatment/${Id}`, treatment)
  }

  async GetTreatment(Id) {
    return this._returnEmptyOn404(this.api.get(`/GetTreatment/${Id}`))
  }

  async GetAllTreatments() {
    return this._returnEmptyOn404(this.api.get(`/GetAllTreatments`))
  }

  // ---------------- NOTÍCIAS ----------------
  async CreateNotice(notice) {
    return this.api.post('/CreateNotice', notice)
  }

  async UpdateNotice(Id, notice) {
    return this.api.put(`/UpdateNotice/${Id}`, notice)
  }

  async GetNotice(Id) {
    return this._returnEmptyOn404(this.api.get(`/GetNotice/${Id}`))
  }

  async GetAllNoticies() {
    return this._returnEmptyOn404(this.api.get('/GetAllNoticies'))
  }

  async GetAllNoticiesByUser(Email) {
    return this._returnEmptyOn404(this.api.get(`/GetAllNoticiesByUser/${Email}`))
  }
  async GetApprovedNoticies() {
    return this._returnEmptyOn404(this.api.get('/GetApprovedNoticies'))
  }

  async GetPendentNotices() {
    return this._returnEmptyOn404(this.api.get('/GetPendentNotices'))
  }

  async GetReportedNotices() {
    return this._returnEmptyOn404(this.api.get('/GetReportedNotices'))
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
    return this.api.put(`/ApproveNotice/${Id}`, moderador)
  }

  async RejectNotice(Id, motivo) {
    return this.api.put(`/RejectNotice/${Id}`, motivo)
  }

  async DeleteNotice(Id) {
    return this.api.put(`/DeleteNotice/${Id}`)
  }

  // ---------------- ROTINAS ----------------
  async CreateRoutine(routine) {
    return this.api.post(`/CreateRoutine`, routine)
  }

  async UpdateRoutine(Id, routine) {
    return this.api.put(`/UpdateRoutine/${Id}`, routine)
  }

  async GetRoutine(Id) {
    return this._returnEmptyOn404(this.api.get(`/GetRoutine/${Id}`))
  }

  async GetAllRoutines() {
    return this._returnEmptyOn404(this.api.get(`/GetAllRoutines`))
  }

  async GetAllRoutinesByUser(Email) {
    return this._returnEmptyOn404(
      this.api.get(`/GetAllRoutinesByUse
 r/${Email}`),
    )
  }

  async DeleteRoutine(Id) {
    return this.api.delete(`/DeleteRoutine/${Id}`)
  }
}

export default new BeEspectroService()
