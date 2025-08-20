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

  // Criar usuário
  async createUser(userData) {
    return this.api.post('/CreateUser', userData)
  }

  // buscar dados usuário
  async getUser(id) {
    return this.api.get(`/GetUser/${id}`)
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
}

export default new BeEspectroService()
