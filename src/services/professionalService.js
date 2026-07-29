import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class ProfessionalServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Doctor',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Doctor',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async GetAllMedicos() {
    return this.api.get(`/Doctor/GetAllMedicos`)
  }

  async AddReview(id, review) {
    return this.api.post(`/Doctor/AddReview/${id}`, review)
  }

  async GetReviews(professionalId) {
    return this.api.get(`/Doctor/GetReviews/${professionalId}`)
  }
}
export default new ProfessionalServices()
