import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,

class ActivityService {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //  'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Activities',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Activities',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // ----------------- CREATE -----------------
  async CreateActivity(formData) {
    return this.api.post('/Activities/CreateActivity', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ----------------- UPDATE -----------------
  async UpdateActivity(id, formData) {
    return this.api.put(`/Activities/UpdateActivity/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ----------------- DELETE -----------------
  async DeleteActivity(id) {
    return this.api.delete(`/Activities/DeleteActivity/${id}`)
  }

  // ----------------- GET BY USER -----------------
  async GetActivitiesByUser(email, filters = {}) {
    return this.api.get(`/Activities/GetActivitiesByUser/${encodeURIComponent(email)}`, {
      params: filters, // { startDate, endDate, status, professional }
    })
  }

  // ----------------- GET BY ID -----------------
  async GetActivity(id) {
    return this.api.get(`/Activities/GetActivity/${id}`)
  }

  // ----------------- TOGGLE COMPLETED -----------------
  async ToggleCompleted(id, isCompleted, comment = '') {
    return this.api.post(
      `/Activities/ToggleCompleted/${id}?isCompleted=${isCompleted}&comment=${encodeURIComponent(comment)}`,
    )
  }

  // ----------------- PROGRESS -----------------
  async GetProgressByUser(email) {
    return this.api.get(`/Activities/GetProgressByUser/${encodeURIComponent(email)}`)
  }

  // ----------------- CALENDAR VIEW -----------------
  async GetCalendarEventsByUser(email) {
    return this.api.get(`/Activities/GetCalendarEventsByUser/${encodeURIComponent(email)}`)
  }
}

export default new ActivityService()
