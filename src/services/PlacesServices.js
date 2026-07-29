import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class PlacesService {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Places',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Places',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // ----------------- CREATE -----------------
  async CreatePlace(placeData) {
    return this.api.post('/Places/CreatePlace', placeData) // JSON é padrão
  }

  // ----------------- UPDATE -----------------
  async UpdatePlace(id, formData) {
    return this.api.put(`/Places/UpdatePlace/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ----------------- DELETE -----------------
  async DeletePlace(id) {
    return this.api.delete(`/Places/DeletePlace/${id}`)
  }

  // ----------------- GET ALL -----------------
  async GetAllPlaces() {
    return this.api.get(`/Places/GetAllPlaces`)
  }

  // ----------------- GET BY ID -----------------
  async GetPlace(id) {
    return this.api.get(`/Places/GetPlace/${id}`)
  }

  // ----------------- CREATE -----------------
  async CreateEvaluation(formData) {
    return this.api.post('/Places/CreateEvaluation', formData)
  }

  // ----------------- GET BY place -----------------
  async GetEvaluationsByPlace(placeId) {
    return this.api.get(`/Places/GetEvaluationsByPlace/${placeId}`)
  }
}

export default new PlacesService()
