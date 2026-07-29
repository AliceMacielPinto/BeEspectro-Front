import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,

class AiServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Ai',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Ai',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async Ask(message) {
    return this.api.post(`/Ai/Ask`, message)
  }
}
export default new AiServices()
