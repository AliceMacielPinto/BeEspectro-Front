import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class ReminderServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //  'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Reminder',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Reminder',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateReminder(reminder) {
    return this.api.post(`/Reminder/CreateReminder`, reminder)
  }

  async UpdateReminder(Id, reminder) {
    return this.api.put(`/Reminder/UpdateReminder/${Id}`, reminder)
  }

  async GetRemindersByUser(Email) {
    return this.api.get(`/Reminder/GetRemindersByUser/${Email}`)
  }

  async GetReminder(Id) {
    return this.api.get(`/Reminder/GetReminder/${Id}`)
  }

  async DeleteReminder(Id) {
    return this.api.delete(`/Reminder/DeleteReminder/${Id}`)
  }
}
export default new ReminderServices()
