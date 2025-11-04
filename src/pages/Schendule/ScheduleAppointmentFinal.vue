<template>
  <q-page class="agenda-page q-pa-md">
    <!-- Botão Voltar -->
    <div class="row items-center q-mb-md" style="margin-left: -16px">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <span class="text-bold text-primary text-h6">Agendamento Consulta</span>
    </div>

    <!-- Calendário -->
    <div class="row justify-center q-mb-md">
      <q-date
        v-model="selectedDate"
        minimal
        flat
        :style="{ backgroundColor: 'var(--system-color)' }"
        :options="availableDates"
        class="calendar-clean"
      />
    </div>

    <!-- Seleção de horário -->
    <div class="row justify-around q-mb-md">
      <q-btn
        v-for="time in horarios"
        :key="time"
        outline
        rounded
        :color="selectedTime === time ? 'primary' : 'grey-7'"
        @click="selectedTime = time"
      >
        {{ time }}
      </q-btn>
    </div>

    <!-- Formulário -->
    <q-input outlined dense v-model="form.nome" label="Nome" class="q-mb-sm" />
    <q-input outlined dense v-model="form.cpf" label="CPF" mask="###.###.###-##" class="q-mb-sm" />
    <q-input
      outlined
      dense
      v-model="form.telefone"
      label="Telefone"
      mask="(##) #####-####"
      class="q-mb-md"
    />

    <!-- Botão Confirmar -->
    <div class="row justify-center">
      <q-btn
        label="Confirmar"
        color="positive"
        class="q-px-xl"
        rounded
        @click="confirmarConsulta"
      />
    </div>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'
import DoctorService from 'src/services/DoctorService'

export default {
  props: {
    medicoId: { type: Number, required: true },
  },
  data() {
    return {
      selectedDate: '', // data escolhida
      selectedTime: '', // horário escolhido
      horarios: ['15:00', '15:30', '16:00', '16:30'],
      form: {
        nome: '',
        cpf: '',
        telefone: '',
      },
      pacienteId: null,
    }
  },
  mounted() {
    console.log('prop medicoId', this.medicoId) // agora vai mostrar 2 (Number)
    this.carregarDadosUsuario()
  },
  methods: {
    async carregarDadosUsuario() {
      const email = localStorage.getItem('email')
      if (!email) return

      this.loading = true
      try {
        const res = await BeEspectroService.getUser(email)
        // Supondo que o retorno seja algo como res.data = { nome, cpf, telefone }
        console.log('USUARIO: ', res)
        this.pacienteId = res.data.userId
        this.form.nome = res.data.name || ''
        this.form.cpf = res.data.cpf || ''
        this.form.telefone = res.data.phoneNumber || ''
      } catch (err) {
        console.error('Erro ao carregar dados do usuário:', err)
        this.$q.notify({
          type: 'negative',
          message: 'Não foi possível carregar seus dados.',
        })
      } finally {
        this.loading = false
      }
    },
    availableDates(date) {
      // Exemplo: bloquear domingos
      const day = new Date(date).getDay()
      return day !== 0
    },
    async confirmarConsulta() {
      if (!this.selectedDate || !this.selectedTime) {
        this.$q.notify({
          type: 'warning',
          message: 'Escolha uma data e um horário para a consulta.',
        })
        return
      }

      const payload = {
        MedicoId: 0, // se a API aceitar, podemos buscar pelo email do médico
        PacienteNome: this.form.nome,
        DataHora: `${this.selectedDate} ${this.selectedTime}`,
        Local: 'Consultório do médico',
        Observacao: '',
        Status: 'Aguardando Aprovação',
        UserId: this.pacienteId,
        // Se possível, inclua uma busca do MedicoId pelo email
      }

      try {
        // Buscar o médico pelo email e pegar o id
        //const medico = await DoctorService.GetMedico(this.emailMedico)
        payload.MedicoId = this.MedicoId || Number(this.$route.params.MedicoId)
        console.log('ID MEDICO:', payload.MedicoId)

        const res = await DoctorService.CreateConsulta(payload)
        console.log('Consulta criada:', res)
        this.$q.notify({ type: 'positive', message: 'Consulta agendada com sucesso!' })
        this.$router.push('/home')
      } catch (err) {
        console.error('Erro ao criar consulta:', err)
        this.$q.notify({ type: 'negative', message: 'Não foi possível agendar a consulta.' })
      }
    },
  },
}
</script>

<style scoped>
.agenda-page {
  background: #fff;
  min-height: 100vh;
}

.q-date {
  border-radius: 12px;
  overflow: hidden;
}

.q-btn {
  min-width: 70px;
}

.calendar-clean {
  background: transparent !important; /* remove o fundo */
  box-shadow: none !important; /* tira sombra */
  border-radius: 0 !important; /* sem borda arredondada */
  transform: scale(1.2); /* aumenta em 20% */
  transform-origin: center; /* garante que cresce do centro */
}
</style>
