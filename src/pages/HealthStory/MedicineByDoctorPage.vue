<template>
  <q-page class="prescrever-medicamento-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">PRESCREVER MEDICAMENTO</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.PatientName" label="Nome do Paciente" outlined required />
      <q-input v-model="form.PatientEmail" label="Email do Paciente" outlined required />
      <q-input v-model="form.MedicineName" label="Nome do medicamento" outlined required />
      <q-input v-model="form.Description" label="Descrição" outlined required />
      <q-input v-model="form.Dosage" label="Dosagem (mg por kg))" outlined required />
      <q-input
        v-model="form.PatientWeight"
        label="Peso do paciente (kg)"
        outlined
        type="number"
        required
      />
      <q-input v-model="form.RecommendedDose" label="Dose recomendada" outlined readonly />

      <!-- Botão calcular dose -->
      <div class="row justify-center q-mt-md">
        <q-btn
          label="Calcular automaticamente"
          :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
          rounded
          @click="calcularDose"
        />
      </div>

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
  name: 'PrescreverMedicamentoPage',
  data() {
    return {
      form: {
        Id: 0,
        PatientName: '',
        PatientEmail: '',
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
    calcularDose() {
      if (!this.form.Dosage || !this.form.PatientWeight) {
        this.$q.notify({ type: 'negative', message: 'Preencha dosagem e peso para calcular.' })
        return
      }
      // Exemplo simples: dose = dosagem * peso
      this.form.RecommendedDose = (
        Number(this.form.Dosage) * Number(this.form.PatientWeight)
      ).toFixed(2)
    },
    async onSubmit() {
      try {
        if (!this.form.UserCreation) {
          this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
          return
        }

        // Preencher data de criação
        this.form.DateCreation = new Date().toISOString()

        console.log('Objeto medicine:', this.form)

        // Chamar API para salvar
        await HealthHistoryService.CreateMedicine(this.form)

        this.$q.notify({ type: 'positive', message: 'Prescrição salva com sucesso!' })
        this.$router.push('/medicamentos')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao salvar prescrição.' })
        console.error(err)
      }
    },
  },
}
</script>

<style scoped>
.prescrever-medicamento-page {
  min-height: 100vh;
}
</style>
