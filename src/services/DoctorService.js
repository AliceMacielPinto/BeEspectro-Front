import axios from 'axios'

class DoctorServices {
  constructor() {
    this.api = axios.create({
      baseURL: 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Doctor',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Doctor',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateMedico(doctor) {
    return this.api.post(`/CreateMedico`, doctor)
  }

  async UpdateMedico(Id, doctor) {
    return this.api.put(`/UpdateMedico/${Id}`, doctor)
  }

  async GetAllMedicos() {
    return this.api.get(`/GetAllMedicos`)
  }

  async GetMedico(Id) {
    return this.api.get(`/GetMedico/${Id}`)
  }

  async DeleteMedico(Id) {
    return this.api.put(`/DeleteMedico/${Id}`)
  }

  async AprovarMedico(id) {
    return this.api.patch(`/AprovarMedico/${id}`)
  }

  async RejeitarMedico(id) {
    return this.api.patch(`/RejeitarMedico/${id}`)
  }

  async GetAllUnApprovedMedicos() {
    return this.api.get(`/GetAllUnApprovedMedicos`)
  }

  // CONSULTAS
  async CreateConsulta(consulta) {
    return this.api.post(`/CreateConsulta`, consulta)
  }

  async UpdateConsultaStatus(Id, status) {
    return this.api.put(`/UpdateConsultaStatus/${Id}`, status)
  }

  async GetConsultasByMedico(Id) {
    return this.api.get(`/GetConsultasByMedico/${Id}`)
  }

  async GetConsultasByUser(Id) {
    return this.api.get(`/GetConsultasByUser/${Id}`)
  }

  async GetConsulta(Id) {
    return this.api.get(`/GetConsulta/${Id}`)
  }
}
export default new DoctorServices()
