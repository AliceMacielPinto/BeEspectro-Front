import axios from 'axios'

class EmotionRegulationServices {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/EmotionRegulation',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/EmotionRegulation',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateEmotion(emotion) {
    return this.api.post(`/CreateEmotion`, emotion)
  }

  async GetEmotionsByUser(Email) {
    return this.api.get(`/GetEmotionsByUser/${Email}`)
  }

  async GetEmotion(Id) {
    return this.api.get(`/GetEmotion/${Id}`)
  }

  async DeleteEmotion(Id) {
    return this.api.put(`/DeleteEmotion/${Id}`)
  }
}
export default new EmotionRegulationServices()
