import axios from 'axios'

class AiServices {
  constructor() {
    this.api = axios.create({
      baseURL: 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Ai',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Ai',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async Ask(message) {
    return this.api.post(`/Ask`, message)
  }
}
export default new AiServices()
