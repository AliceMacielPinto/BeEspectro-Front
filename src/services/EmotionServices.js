import axios from 'axios'

class EmotionServices {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Stories',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Stories',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateStory(emotion) {
    return this.api.post(`/CreateStory`, emotion)
  }

  async GetStories() {
    return this.api.get(`/GetStories`)
  }

  async GetStory(Id) {
    return this.api.get(`/GetStory/${Id}`)
  }

  async DeleteStory(Id) {
    return this.api.delete(`/DeleteStory/${Id}`)
  }
}
export default new EmotionServices()
