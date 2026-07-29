import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,

class CommunicationServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //  'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Communication',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Communication',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateCategory(category) {
    return this.api.post(`/Communication/CreateCategory`, category)
  }

  async GetCategories() {
    return this.api.get(`/Communication/GetCategories`)
  }

  async CreatePictogram(pictogram) {
    return this.api.post(`/Communication/CreatePictogram`, pictogram)
  }

  async GetPictograms(categoryId) {
    return this.api.get(`/Communication/GetPictograms/${categoryId}`)
  }

  async GetAllPictograms() {
    return this.api.get(`/Communication/GetAllPictograms`)
  }

  async SendMessage(message) {
    return this.api.post(`/Communication/SendMessage`, message)
  }

  async GetMessages(userId) {
    return this.api.get(`/Communication/GetMessages/${userId}`)
  }

  async AddFavorite(favorite) {
    return this.api.post(`/Communication/AddFavorite`, favorite)
  }

  async GetFavorites(userId) {
    return this.api.get(`/Communication/GetFavorites/${userId}`)
  }
}
export default new CommunicationServices()
