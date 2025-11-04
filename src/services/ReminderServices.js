import axios from 'axios'

class ReminderServices {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Reminder',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Reminder',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateReminder(reminder) {
    return this.api.post(`/CreateReminder`, reminder)
  }

  async UpdateReminder(Id, reminder) {
    return this.api.put(`/UpdateReminder/${Id}`, reminder)
  }

  async GetRemindersByUser(Email) {
    return this.api.get(`/GetRemindersByUser/${Email}`)
  }

  async GetReminder(Id) {
    return this.api.get(`/GetReminder/${Id}`)
  }

  async DeleteReminder(Id) {
    return this.api.delete(`/DeleteReminder/${Id}`)
  }
}
export default new ReminderServices()
