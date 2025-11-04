import axios from 'axios'

class CalendarServices {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Calendar',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Calendar',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateEvent(evento) {
    return this.api.post(`/CreateEvent`, evento)
  }

  async UpdateEvent(Id, evento) {
    return this.api.put(`/UpdateEvent/${Id}`, evento)
  }

  async GetEventsByUser(Email) {
    return this.api.get(`/GetEventsByUser/${Email}`)
  }

  async GetEvent(Id) {
    return this.api.get(`/GetEvent/${Id}`)
  }

  async DeleteEvent(Id) {
    return this.api.put(`/DeleteEvent/${Id}`)
  }
}
export default new CalendarServices()
