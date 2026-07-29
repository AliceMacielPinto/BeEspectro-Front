import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class CalendarServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Calendar',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Calendar',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateEvent(evento) {
    return this.api.post(`/Calendar/CreateEvent`, evento)
  }

  async UpdateEvent(Id, evento) {
    return this.api.put(`/Calendar/UpdateEvent/${Id}`, evento)
  }

  async GetEventsByUser(Email) {
    return this.api.get(`/Calendar/GetEventsByUser/${Email}`)
  }

  async GetEvent(Id) {
    return this.api.get(`/Calendar/GetEvent/${Id}`)
  }

  async DeleteEvent(Id) {
    return this.api.put(`/Calendar/DeleteEvent/${Id}`)
  }
}
export default new CalendarServices()
