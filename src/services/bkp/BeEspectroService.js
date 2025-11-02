import axios from 'axios'

class BeEspectroService {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/beEspectro',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  //2FA
  async Login2FA(payload) {
    return this.api.post('/Login2FA', payload)
  }

  async SendTwoFactorCode(payload) {
    return this.api.post('/SendTwoFactorCode', payload)
  }

  async VerifyTwoFactorCode(payload) {
    return this.api.post('/VerifyTwoFactorCode', payload)
  }

  // Criar usuário
  async createUser(userData) {
    return this.api.post('/CreateUser', userData)
  }

  // buscar dados usuário
  async getUser(email) {
    return this.api.get(`/GetUser/${email}`)
  }

  // realizar o login
  async login(loginData) {
    return this.api.post(`/Login`, loginData)
  }

  // criar nova senha
  async ForgotPassword(Data) {
    return this.api.post(`/ForgotPassword`, Data)
  }

  // verificar código para nova senha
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
    return this.api.get(`/GetApprovedSearches`)
  }

  async GetSearch(Id) {
    return this.api.get(`/GetSearch/${Id}`)
  }

  async GetAllSearchesByUser(Email) {
    return this.api.get(`/GetAllSearchesByUser/${Email}`)
  }

  async GetWaitingAprovationSearches() {
    return this.api.get(`/GetWaitingAprovationSearches`)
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
    return this.api.get(`/GetEvent/${Id}`)
  }

  async GetAllEvents() {
    return this.api.get(`/GetAllEvents`)
  }

  async GetAllEventsByUser(Email) {
    return this.api.get(`/GetAllEventsByUser/${Email}`)
  }

  // ---------------- INFORMATIVOS ----------------

  async CreateInformative(informative) {
    return this.api.post(`/CreateInformative`, informative)
  }

  async UpdateInformative(Id, informative) {
    return this.api.put(`/UpdateInformative/${Id}`, informative)
  }

  async GetInformative(Id) {
    return this.api.get(`/GetInformative/${Id}`)
  }

  async GetApprovedInformative() {
    return this.api.get(`/GetApprovedInformative`)
  }

  async GetWaitingAprovationInformatives() {
    return this.api.get(`/GetWaitingAprovationInformatives`)
  }

  async GetAllInformativesByUser(Email) {
    return this.api.get(`/GetAllInformativesByUser/${Email}`)
  }

  async SendStatusChangeNotificationInformative(informative) {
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
    return this.api.get(`/GetTreatment/${Id}`)
  }

  async GetAllTreatments() {
    return this.api.get(`/GetAllTreatments`)
  }

  // ---------------- NOTICIAS ----------------

  async CreateNotice(notice) {
    return this.api.post(`/CreateNotice`, notice)
  }

  async UpdateNotice(Id, notice) {
    return this.api.put(`/UpdateNotice/${Id}`, notice)
  }

  async GetNotice(Id) {
    return this.api.get(`/GetNotice/${Id}`)
  }

  async GetAllNoticies() {
    return this.api.get(`/GetAllNoticies`)
  }

  async GetApprovedNoticies() {
    return this.api.get(`/GetApprovedNoticies`)
  }

  async GetPendentNotices() {
    return this.api.get(`/GetPendentNotices`)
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
    return this.api.get(`/GetRoutine/${Id}`)
  }

  async GetAllRoutines() {
    return this.api.get(`/GetAllRoutines`)
  }

  async GetAllRoutinesByUser(Email) {
    return this.api.get(`/GetAllRoutinesByUser/${Email}`)
  }

  async DeleteRoutine(Id) {
    return this.api.delete(`/DeleteRoutine/${Id}`)
  }
}

export default new BeEspectroService()
