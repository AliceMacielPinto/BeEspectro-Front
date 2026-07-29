import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class EmotionRegulationServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      // 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/EmotionRegulation',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/EmotionRegulation',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateEmotion(emotion) {
    return this.api.post(`/EmotionRegulation/CreateEmotion`, emotion)
  }

  async GetEmotionsByUser(Email) {
    return this.api.get(`/EmotionRegulation/GetEmotionsByUser/${Email}`)
  }

  async GetEmotion(Id) {
    return this.api.get(`/EmotionRegulation/GetEmotion/${Id}`)
  }

  async DeleteEmotion(Id) {
    return this.api.put(`/EmotionRegulation/DeleteEmotion/${Id}`)
  }
}
export default new EmotionRegulationServices()
