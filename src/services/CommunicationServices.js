import axios from 'axios'

class CommunicationServices {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Communication',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Communication',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateCategory(category) {
    return this.api.post(`/CreateCategory`, category)
  }

  async GetCategories() {
    return this.api.get(`/GetCategories`)
  }

  async CreatePictogram(pictogram) {
    return this.api.post(`/CreatePictogram`, pictogram)
  }

  async GetPictograms(categoryId) {
    return this.api.get(`/GetPictograms/${categoryId}`)
  }

  async GetAllPictograms() {
    return this.api.get(`/GetAllPictograms`)
  }

  async SendMessage(message) {
    return this.api.post(`/SendMessage`, message)
  }

  async GetMessages(userId) {
    return this.api.get(`/GetMessages/${userId}`)
  }

  async AddFavorite(favorite) {
    return this.api.post(`/AddFavorite`, favorite)
  }

  async GetFavorites(userId) {
    return this.api.get(`/GetFavorites/${userId}`)
  }
}
export default new CommunicationServices()
