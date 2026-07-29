<template>
  <q-page class="cadastro-medicamento-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">ADICIONAR MEDICAMENTO</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.MedicineName" label="Nome" outlined required />
      <q-input v-model="form.Description" label="Descrição" outlined required />
      <q-input v-model="form.ResponsibleDoctor" label="Médico responsável" outlined required />
      <q-input v-model="form.Dosage" label="Dosagem" outlined required />
      <q-input v-model="form.PatientName" label="Nome do paciente" outlined required />
      <q-input v-model="form.PatientEmail" label="Email do paciente" outlined required />

      <!-- Botão salvar -->
      <div class="row justify-center q-mt-lg">
        <q-btn
          label="Salvar"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          type="submit"
          rounded
          class="q-px-xl"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import HealthHistoryService from 'src/services/HealthStoryService'

export default {
  name: 'CadastroMedicamentoPage',
  data() {
    return {
      form: {
        Id: 0,
        PatientName: '',
        PatientEmail: localStorage.getItem('email') || '',
        MedicineName: '',
        Description: '',
        ResponsibleDoctor: '',
        UserCreation: localStorage.getItem('email') || '',
        Dosage: '',
        PatientWeight: '',
        RecommendedDose: '',
        DateCreation: '',
      },
    }
  },
  methods: {
    async onSubmit() {
      try {
        // Validar email do usuário
        if (!this.form.UserCreation) {
          this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
          return
        }

        // Preencher a data de criação
        this.form.DateCreation = new Date().toISOString()

        console.log('Objeto medicine:', this.form)

        // Chamar a API
        await HealthHistoryService.CreateMedicine(this.form)

        this.$q.notify({ type: 'positive', message: 'Medicamento cadastrado com sucesso!' })
        this.$router.push('/medicamentos')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao cadastrar medicamento.' })
        console.error(err)
      }
    },
  },
}
</script>

<style scoped>
.cadastro-medicamento-page {
  min-height: 100vh;
}
</style>
