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

  async updateUser(userData) {
    return this.api.put('/UpdateUser', userData)
  }
}

export default new BeEspectroService()
