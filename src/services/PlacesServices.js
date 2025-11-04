import axios from 'axios'

class PlacesService {
  constructor() {
    this.api = axios.create({
      baseURL: 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Places',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Places',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // ----------------- CREATE -----------------
  async CreatePlace(placeData) {
    return this.api.post('/CreatePlace', placeData) // JSON é padrão
  }

  // ----------------- UPDATE -----------------
  async UpdatePlace(id, formData) {
    return this.api.put(`/UpdatePlace/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ----------------- DELETE -----------------
  async DeletePlace(id) {
    return this.api.delete(`/DeletePlace/${id}`)
  }

  // ----------------- GET ALL -----------------
  async GetAllPlaces() {
    return this.api.get(`/GetAllPlaces`)
  }

  // ----------------- GET BY ID -----------------
  async GetPlace(id) {
    return this.api.get(`/GetPlace/${id}`)
  }

  // ----------------- CREATE -----------------
  async CreateEvaluation(formData) {
    return this.api.post('/CreateEvaluation', formData)
  }

  // ----------------- GET BY place -----------------
  async GetEvaluationsByPlace(placeId) {
    return this.api.get(`/GetEvaluationsByPlace/${placeId}`)
  }
}

export default new PlacesService()
