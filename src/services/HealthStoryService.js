import axios from 'axios'

class HealthHistoryServices {
  constructor() {
    this.api = axios.create({
      baseURL:
        'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/HealthHistory',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }
  async CreateExam(exam) {
    return this.api.post(`/CreateExam`, exam)
  }

  async UpdateExam(Id, exam) {
    return this.api.put(`/UpdateExam/${Id}`, exam)
  }

  async GetExamsByUser(Email) {
    return this.api.get(`/GetExamsByUser/${Email}`)
  }

  async GetExam(Id) {
    return this.api.get(`/GetExam/${Id}`)
  }

  async DeleteExam(Id) {
    return this.api.delete(`/DeleteExam/${Id}`)
  }

  async CreateTherapy(therapy, file, token) {
    // therapy é um objeto { Title, Description, Date, PatientEmail, ResponsibleDoctorEmail, Location?, Observations? }

    const formData = new FormData()
    formData.append('Title', therapy.Title)
    formData.append('Description', therapy.Description)
    formData.append('Date', therapy.Date.toISOString()) // Date precisa estar em string
    formData.append('PatientEmail', therapy.PatientEmail)
    formData.append('ResponsibleDoctorEmail', therapy.ResponsibleDoctorEmail)

    if (therapy.Location) formData.append('Location', therapy.Location)
    if (therapy.Observations) formData.append('Observations', therapy.Observations)
    if (file) formData.append('File', file) // file é do tipo File do input HTML

    return this.api.post(`/Therapies`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        // 'Content-Type' não precisa ser setado, o browser faz automatico para FormData
      },
    })
  }
  async GetTherapiesByEmail(email, token) {
    return this.api.get(`/Therapies/ByEmail/${encodeURIComponent(email)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }
  // Buscar terapia específica
  async GetTherapyById(id, token) {
    return this.api.get(`/Therapies/ById/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Atualizar terapia
  async UpdateTherapy(id, therapy, file, token) {
    const formData = new FormData()
    formData.append('Title', therapy.title)
    formData.append('Description', therapy.description)
    formData.append('Doctor', therapy.doctor)
    formData.append('UserEmail', therapy.userEmail)
    formData.append('Date', therapy.date)
    formData.append('Location', therapy.location)
    formData.append('Observations', therapy.observations)
    if (file) formData.append('File', file)

    return this.api.put(`/Therapies/Update/${encodeURIComponent(id)}`, formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }
  async DeleteTherapy(id, token) {
    return this.api.delete(`Therapies/Delete/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }
  async GetPendingTherapies(token) {
    return this.api.get(`/Therapies/Pending`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }
  async ApproveTherapy(id, token) {
    return this.api.post(`/Therapies/Approve/${id}`, null, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  async RejectTherapy(id, reason, token) {
    const formData = new FormData()
    formData.append('Reason', reason)
    return this.api.post(`/Therapies/Reject/${id}`, formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Buscar tratamento por ID
  async GetTreatmentById(id, token) {
    return this.api.get(`/Treatments/ById/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Buscar tratamentos por e-mail
  async GetTreatmentsByEmail(email, token) {
    return this.api.get(`/Treatments/ByEmail/${encodeURIComponent(email)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Criar tratamento (já ajustado anteriormente)
  async CreateTreatment(therapy, file, token) {
    const formData = new FormData()
    formData.append('Title', therapy.Title)
    formData.append('Description', therapy.Description)
    formData.append('StartDate', therapy.StartDate.toISOString())
    if (therapy.EndDate) formData.append('EndDate', therapy.EndDate.toISOString())
    formData.append('PatientEmail', therapy.PatientEmail)
    formData.append('ResponsibleDoctorEmail', therapy.ResponsibleDoctorEmail)
    if (therapy.Location) formData.append('Location', therapy.Location)
    if (therapy.Observations) formData.append('Observations', therapy.Observations)
    if (file) formData.append('File', file)

    return this.api.post(`/Treatments`, formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Atualizar tratamento
  async UpdateTreatment(id, therapy, file, token) {
    const formData = new FormData()
    formData.append('Title', therapy.Title)
    formData.append('Description', therapy.Description)
    formData.append('Doctor', therapy.Doctor)
    formData.append('UserEmail', therapy.UserEmail)
    formData.append('StartDate', therapy.StartDate.toISOString())
    if (therapy.EndDate) formData.append('EndDate', therapy.EndDate.toISOString())
    if (therapy.Observations) formData.append('Observations', therapy.Observations)
    if (file) formData.append('File', file)

    return this.api.put(`/Treatments/Update/${encodeURIComponent(id)}`, formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Buscar tratamentos pendentes
  async GetPendingTreatments(token) {
    return this.api.get(`/Treatments/Pending`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Aprovar tratamento
  async ApproveTreatment(id, token) {
    return this.api.post(`/Treatments/Approve/${encodeURIComponent(id)}`, null, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Rejeitar tratamento (com motivo)
  async RejectTreatment(id, reason, token) {
    const formData = new FormData()
    formData.append('Reason', reason)

    return this.api.post(`/Treatments/Reject/${encodeURIComponent(id)}`, formData, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  // Excluir tratamento
  async DeleteTreatment(id, token) {
    return this.api.delete(`/Treatments/Delete/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
  }

  async CreateMedicine(medicine) {
    return this.api.post(`/CreateMedicine`, medicine)
  }

  async UpdateMedicine(Id, medicine) {
    return this.api.put(`/UpdateMedicine/${Id}`, medicine)
  }

  async GetMedicinesByUser(Email) {
    return this.api.get(`/GetMedicinesByUser/${Email}`)
  }

  async GetMedicine(Id) {
    return this.api.get(`/GetMedicine/${Id}`)
  }

  async DeleteMedicine(Id) {
    return this.api.delete(`/DeleteMedicine/${Id}`)
  }

  async CreateNote(Note) {
    return this.api.post(`/CreateNote`, Note)
  }

  async UpdateNote(Id, Note) {
    return this.api.put(`/UpdateNote/${Id}`, Note)
  }

  async GetNotesByUser(Email) {
    return this.api.get(`/GetNotesByUser/${Email}`)
  }

  async GetNote(Id) {
    return this.api.get(`/GetNote/${Id}`)
  }

  async DeleteNote(Id) {
    return this.api.delete(`/DeleteNote/${Id}`)
  }
}
export default new HealthHistoryServices()
