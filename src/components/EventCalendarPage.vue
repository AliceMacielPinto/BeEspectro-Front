<template>
  <q-page class="cadastro-evento-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">CADASTRAR EVENTO</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.Title" label="Título" outlined required />
      <q-input v-model="form.Localization" label="Localização" outlined required />

      <!-- Datas com hora -->
      <q-input
        v-model="form.StartDate"
        label="Data e Hora Início"
        type="datetime-local"
        outlined
        required
      />
      <q-input
        v-model="form.EndDate"
        label="Data e Hora Fim"
        type="datetime-local"
        outlined
        required
      />

      <q-input v-model="form.Observation" label="Observações" type="textarea" outlined />
      <q-input v-model="form.AlertMinutes" label="Alerta (minutos antes)" type="number" outlined />
      <q-input v-model="form.Participant" label="Participantes" outlined />

      <!-- Select para cores -->
      <q-select
        v-model="form.Color"
        :options="colorOptions"
        label="Cor do Evento"
        outlined
        emit-value
        map-options
        required
      >
        <template v-slot:option="scope">
          <q-item clickable v-bind="scope.itemProps">
            <q-item-section avatar>
              <div
                :style="{
                  backgroundColor: scope.opt.value,
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                }"
              ></div>
            </q-item-section>
            <q-item-section>{{ scope.opt.label }}</q-item-section>
          </q-item>
        </template>
      </q-select>

      <!-- Botão salvar -->
      <div class="row justify-center q-mt-lg">
        <q-btn label="Salvar" color="primary" type="submit" rounded class="q-px-xl" />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import CalendarServices from 'src/services/CalendarServices'

export default {
  name: 'CadastroEventoPage',
  data() {
    return {
      form: {
        Id: 0,
        Title: '',
        Localization: '',
        StartDate: '',
        EndDate: '',
        Observation: '',
        AlertMinutes: '',
        Color: '',
        Participant: '',
        DateCreation: '',
        UserCreation: localStorage.getItem('email') || '',
      },
      colorOptions: [
        { label: 'Azul', value: '#2196F3' },
        { label: 'Verde', value: '#4CAF50' },
        { label: 'Amarelo', value: '#FFEB3B' },
        { label: 'Vermelho', value: '#F44336' },
        { label: 'Roxo', value: '#9C27B0' },
      ],
    }
  },
  methods: {
    async onSubmit() {
      try {
        if (!this.form.UserCreation) {
          this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
          return
        }

        this.form.DateCreation = new Date().toISOString()
        console.log('EVENTO: ', this.form)
        await CalendarServices.CreateEvent(this.form)

        this.$q.notify({ type: 'positive', message: 'Evento cadastrado com sucesso!' })
        this.$router.push('/calendario')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao cadastrar evento.' })
        console.error(err)
      }
    },
  },
}
</script>

<style scoped>
.cadastro-evento-page {
  min-height: 100vh;
}

.upload-card {
  border: 2px dashed #ccc;
  border-radius: 12px;
  transition: border-color 0.3s ease;
}

.upload-card:hover {
  border-color: var(--q-primary);
  background: #f9f9f9;
}

.hidden {
  display: none;
}
</style>
