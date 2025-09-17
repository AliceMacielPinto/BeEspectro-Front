<template>
  <q-page padding>
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-md">
      <q-btn flat dense icon="arrow_back" label="Voltar" @click="$router.back()" />
    </div>

    <!-- Título -->
    <h6 class="text-primary text-bold q-mb-xl">ADICIONAR TERAPIA</h6>

    <!-- Formulário -->
    <q-form @submit.prevent="saveTherapy" class="q-gutter-md">
      <!-- Campo Título -->
      <div>
        <label class="text-black text-bold">Título</label>
        <q-input v-model="form.title" outlined dense required style="border-radius: 12px" />
      </div>

      <!-- Campo Descrição -->
      <div>
        <label class="text-black text-bold">Descrição</label>
        <q-input
          v-model="form.description"
          outlined
          dense
          type="textarea"
          autogrow
          style="border-radius: 12px"
        />
      </div>

      <!-- Campo Email do Paciente -->
      <div>
        <label class="text-black text-bold">E-mail do Paciente</label>
        <q-input
          v-model="form.patientEmail"
          type="email"
          outlined
          dense
          required
          style="border-radius: 12px"
        />
      </div>

      <!-- Campo Médico Responsável -->
      <div>
        <label class="text-black text-bold">E-mail do Médico Responsável</label>
        <q-input
          v-model="form.responsibleDoctorEmail"
          type="email"
          outlined
          dense
          required
          style="border-radius: 12px"
        />
      </div>

      <!-- Campo Data -->
      <div>
        <label class="text-black text-bold">Data</label>
        <q-input
          v-model="form.date"
          type="date"
          outlined
          dense
          required
          style="border-radius: 12px"
        />
      </div>

      <!-- Campo Local -->
      <div>
        <label class="text-black text-bold">Local</label>
        <q-input v-model="form.location" outlined dense style="border-radius: 12px" />
      </div>

      <!-- Campo Observações -->
      <div>
        <label class="text-black text-bold">Observações</label>
        <q-input
          v-model="form.observations"
          outlined
          dense
          type="textarea"
          autogrow
          style="border-radius: 12px"
        />
      </div>

      <!-- Campo Arquivo -->
      <div>
        <label class="text-black text-bold">Inserir arquivo</label>
        <q-input
          outlined
          dense
          readonly
          v-model="fileName"
          placeholder="Selecione um arquivo"
          style="border-radius: 12px"
        >
          <template v-slot:append>
            <q-icon name="upload" class="cursor-pointer" @click="triggerFileInput" />
          </template>
        </q-input>
        <input
          type="file"
          ref="fileInput"
          class="hidden"
          accept=".pdf,.jpg,.png"
          @change="onFileChange"
        />
      </div>

      <!-- Botão -->
      <div class="row justify-end">
        <q-btn
          label="Salvar"
          color="primary"
          type="submit"
          class="q-px-lg"
          style="border-radius: 20px"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import HealthHistoryServices from 'src/services/HealthStoryService'

import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'

const $q = useQuasar()
const router = useRouter()

// API base correta
/*const API_URL =
  window.location.hostname ===
  'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/HealthHistory/Therapies'
*/
const form = ref({
  title: '',
  description: '',
  patientEmail: '',
  responsibleDoctorEmail: '',
  date: '',
  location: '',
  observations: '',
  file: null,
})

const fileName = ref('')
const fileInput = ref(null)

function triggerFileInput() {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

function onFileChange(event) {
  const selected = event.target.files[0]
  if (selected) {
    fileName.value = selected.name
    form.value.file = selected
  }
}

async function saveTherapy() {
  try {
    if (
      !form.value.title ||
      !form.value.description ||
      !form.value.patientEmail ||
      !form.value.responsibleDoctorEmail ||
      !form.value.date
    ) {
      $q.notify({
        type: 'negative',
        message: 'Preencha todos os campos obrigatórios.',
        position: 'top',
      })
      return
    }

    const token = localStorage.getItem('authToken')

    await HealthHistoryServices.CreateTherapy(form.value, form.value.file, token)

    $q.notify({
      type: 'positive',
      message: 'Terapia salva com sucesso!',
      position: 'top',
    })

    router.push('/health-history/therapies')
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: `Erro: ${error.response?.data?.error || error.message}`,
      position: 'top',
    })
  }
}
</script>

<style scoped>
.hidden {
  display: none;
}
</style>
