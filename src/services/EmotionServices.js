import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class EmotionServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Stories',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Stories',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateStory(emotion) {
    return this.api.post(`/Stories/CreateStory`, emotion)
  }

  async GetStories() {
    return this.api.get(`/Stories/GetStories`)
  }

  async GetStory(Id) {
    return this.api.get(`/Stories/GetStory/${Id}`)
  }

  async DeleteStory(Id) {
    return this.api.delete(`/Stories/DeleteStory/${Id}`)
  }
}
export default new EmotionServices()
