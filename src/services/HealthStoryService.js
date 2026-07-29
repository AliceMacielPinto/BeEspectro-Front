import axios from 'axios'
import { API_LOCAL } from './apiConfig' //API_LOCAL,
class HealthHistoryServices {
  constructor() {
    //    const isLocalhost = window.location.hostname === 'localhost'

    this.api = axios.create({
      baseURL: API_LOCAL,
      // 'https://beespectro2-amdcc5aba2fqaban.canadacentral-01.azurewebsites.net/api/HealthHistory',
      //'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/HealthHistory',
    })
  }

  // ---------------- EXAMES ----------------
  async CreateExam(exam) {
    return this.api.post(`/HealthHistory/CreateExam`, exam)
  }
  async UpdateExam(Id, exam) {
    return this.api.put(`/HealthHistory/UpdateExam/${Id}`, exam)
  }
  async GetExamsByUser(Email) {
    return this.api.get(`/HealthHistory/GetExamsByUser/${Email}`)
  }
  async GetExam(Id) {
    return this.api.get(`/HealthHistory/GetExam/${Id}`)
  }
  async DeleteExam(Id) {
    return this.api.delete(`/HealthHistory/DeleteExam/${Id}`)
  }

  // ---------------- TERAPIAS ----------------
  async CreateTherapy(therapy, file) {
    const formData = new FormData()
    formData.append('Title', therapy.title)
    formData.append('Description', therapy.description)
    formData.append('Date', new Date(therapy.date).toISOString())
    formData.append('PatientEmail', therapy.patientEmail)

    if (therapy.location) formData.append('Location', therapy.location)
    if (therapy.observations) formData.append('Observations', therapy.observations)
    if (file) formData.append('File', file)

    return this.api.post(`/HealthHistory/Therapies`, formData)
  }

  async GetTherapiesByEmail(email) {
    return this.api.get(`/HealthHistory/Therapies/ByEmail/${encodeURIComponent(email)}`)
  }

  async GetTherapyById(id) {
    return this.api.get(`/HealthHistory/Therapies/ById/${encodeURIComponent(id)}`)
  }

  async UpdateTherapy(id, therapy, file) {
    const formData = new FormData()
    formData.append('Title', therapy.title)
    formData.append('Description', therapy.description)
    formData.append('Date', new Date(therapy.date).toISOString())

    if (therapy.location) formData.append('Location', therapy.location)
    if (therapy.observations) formData.append('Observations', therapy.observations)
    if (file) formData.append('File', file)

    return this.api.put(`/HealthHistory/Therapies/Update/${encodeURIComponent(id)}`, formData)
  }

  async DeleteTherapy(id) {
    return this.api.delete(`/HealthHistory/Therapies/Delete/${encodeURIComponent(id)}`)
  }

  // ---------------- TRATAMENTOS ----------------
  async CreateTreatment(treatment, file) {
    const formData = new FormData()
    formData.append('Title', treatment.title)
    formData.append('Description', treatment.description)

    formData.append('StartDate', new Date(treatment.startDate).toISOString())
    if (treatment.endDate) {
      formData.append('EndDate', new Date(treatment.endDate).toISOString())
    }

    formData.append('PatientEmail', treatment.patientEmail)
    if (treatment.location) formData.append('Location', treatment.location)
    if (treatment.observations) formData.append('Observations', treatment.observations)
    if (file) formData.append('File', file)

    return this.api.post(`/HealthHistory/Treatments`, formData)
  }

  async GetTreatmentsByEmail(email) {
    return this.api.get(`/HealthHistory/Treatments/ByEmail/${encodeURIComponent(email)}`)
  }

  async GetTreatmentById(id) {
    return this.api.get(`/HealthHistory/Treatments/ById/${encodeURIComponent(id)}`)
  }

  async UpdateTreatment(id, treatment, file) {
    const formData = new FormData()
    formData.append('Title', treatment.title)
    formData.append('Description', treatment.description)

    formData.append('StartDate', new Date(treatment.startDate).toISOString())
    if (treatment.endDate) {
      formData.append('EndDate', new Date(treatment.endDate).toISOString())
    }

    if (treatment.observations) formData.append('Observations', treatment.observations)
    if (file) formData.append('File', file)

    return this.api.put(`/HealthHistory/Treatments/Update/${encodeURIComponent(id)}`, formData)
  }

  async DeleteTreatment(id) {
    return this.api.delete(`/HealthHistory/Treatments/Delete/${encodeURIComponent(id)}`)
  }

  // ---------------- MEDICAMENTOS ----------------
  async CreateMedicine(medicine) {
    return this.api.post(`/HealthHistory/CreateMedicine`, medicine)
  }
  async UpdateMedicine(Id, medicine) {
    return this.api.put(`/HealthHistory/UpdateMedicine/${Id}`, medicine)
  }
  async GetMedicinesByUser(Email) {
    return this.api.get(`/HealthHistory/GetMedicinesByUser/${Email}`)
  }
  async GetMedicine(Id) {
    return this.api.get(`/HealthHistory/GetMedicine/${Id}`)
  }
  async DeleteMedicine(Id) {
    return this.api.delete(`/HealthHistory/DeleteMedicine/${Id}`)
  }

  // ---------------- ANOTAÇÕES ----------------
  async CreateNote(note) {
    return this.api.post(`/HealthHistory/CreateNote`, note)
  }
  async UpdateNote(Id, note) {
    return this.api.put(`/HealthHistory/UpdateNote/${Id}`, note)
  }
  async GetNotesByUser(Email) {
    return this.api.get(`/HealthHistory/GetNotesByUser/${Email}`)
  }
  async GetNote(Id) {
    return this.api.get(`/HealthHistory/GetNote/${Id}`)
  }
  async DeleteNote(Id) {
    return this.api.delete(`/HealthHistory/DeleteNote/${Id}`)
  }
}

export default new HealthHistoryServices()
