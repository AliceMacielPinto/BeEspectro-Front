import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class DoctorServices {
  constructor() {
    this.api = axios.create({
      baseURL: API_LOCAL,
      //'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/Doctor',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/Doctor',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateMedico(doctor) {
    return this.api.post(`/Doctor/CreateMedico`, doctor)
  }

  async UpdateMedico(Id, doctor) {
    return this.api.put(`/Doctor/UpdateMedico/${Id}`, doctor)
  }

  async GetAllMedicos() {
    return this.api.get(`/Doctor/GetAllMedicos`)
  }

  async GetMedico(Id) {
    return this.api.get(`/Doctor/GetMedico/${Id}`)
  }

  async DeleteMedico(Id) {
    return this.api.put(`/Doctor/DeleteMedico/${Id}`)
  }

  async AprovarMedico(id) {
    return this.api.patch(`/Doctor/AprovarMedico/${id}`)
  }

  async RejeitarMedico(id) {
    return this.api.patch(`/Doctor/RejeitarMedico/${id}`)
  }

  async GetAllUnApprovedMedicos() {
    return this.api.get(`/Doctor/GetAllUnApprovedMedicos`)
  }

  // CONSULTAS
  async CreateConsulta(consulta) {
    return this.api.post(`/Doctor/CreateConsulta`, consulta)
  }

  async UpdateConsultaStatus(Id, status) {
    return this.api.put(`/Doctor/UpdateConsultaStatus/${Id}`, status)
  }

  async GetConsultasByMedico(Id) {
    return this.api.get(`/Doctor/GetConsultasByMedico/${Id}`)
  }

  async GetConsultasByUser(Id) {
    return this.api.get(`/Doctor/GetConsultasByUser/${Id}`)
  }

  async GetConsulta(Id) {
    return this.api.get(`/Doctor/GetConsulta/${Id}`)
  }
}
export default new DoctorServices()
