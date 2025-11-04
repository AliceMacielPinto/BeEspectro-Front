import axios from 'axios'

class ActivityService {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Activities',
      // 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Activities',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // ----------------- CREATE -----------------
  async CreateActivity(formData) {
    return this.api.post('/CreateActivity', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ----------------- UPDATE -----------------
  async UpdateActivity(id, formData) {
    return this.api.put(`/UpdateActivity/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  }

  // ----------------- DELETE -----------------
  async DeleteActivity(id) {
    return this.api.delete(`/DeleteActivity/${id}`)
  }

  // ----------------- GET BY USER -----------------
  async GetActivitiesByUser(email, filters = {}) {
    return this.api.get(`/GetActivitiesByUser/${encodeURIComponent(email)}`, {
      params: filters, // { startDate, endDate, status, professional }
    })
  }

  // ----------------- GET BY ID -----------------
  async GetActivity(id) {
    return this.api.get(`/GetActivity/${id}`)
  }

  // ----------------- TOGGLE COMPLETED -----------------
  async ToggleCompleted(id, isCompleted, comment = '') {
    return this.api.post(
      `/ToggleCompleted/${id}?isCompleted=${isCompleted}&comment=${encodeURIComponent(comment)}`,
    )
  }

  // ----------------- PROGRESS -----------------
  async GetProgressByUser(email) {
    return this.api.get(`/GetProgressByUser/${encodeURIComponent(email)}`)
  }

  // ----------------- CALENDAR VIEW -----------------
  async GetCalendarEventsByUser(email) {
    return this.api.get(`/GetCalendarEventsByUser/${encodeURIComponent(email)}`)
  }
}

export default new ActivityService()
