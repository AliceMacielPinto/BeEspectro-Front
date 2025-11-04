import axios from 'axios'

class WelcomeService {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Welcomes',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Welcomes',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // ----------------- ACOLHIMENTO -----------------
  // ----------------- CREATE -----------------
  async CreateWelcome(welcome) {
    return this.api.post('/CreateWelcome', welcome)
  }

  // ----------------- READ ALL BY USER -----------------
  async GetWelcomesByUser(email) {
    return this.api.get(`/GetWelcomesByUser/${encodeURIComponent(email)}`)
  }

  // ----------------- READ BY ID -----------------
  async GetWelcome(id) {
    return this.api.get(`/GetWelcome/${id}`)
  }

  // ----------------- UPDATE -----------------
  async UpdateWelcome(id, welcome) {
    return this.api.put(`/UpdateWelcome/${id}`, welcome)
  }

  // ----------------- DELETE -----------------
  async DeleteWelcome(id) {
    return this.api.delete(`/DeleteWelcome/${id}`)
  }

  // ----------------- MARK / UNMARK AS READ -----------------
  async MarkWelcomeAsRead(id, userEmail, isRead = true) {
    return this.api.post(
      `/MarkAsRead/${id}?userEmail=${encodeURIComponent(userEmail)}&isRead=${isRead}`,
    )
  }
}

export default new WelcomeService()
