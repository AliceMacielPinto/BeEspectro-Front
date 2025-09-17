<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <q-btn
        flat
        dense
        icon="arrow_back"
        label="Voltar"
        @click="$router.push('/health-history/therapies')"
      />
    </div>

    <h6 class="text-primary text-bold q-mb-xl">EDITAR TERAPIA</h6>

    <q-form @submit.prevent="updateTherapy" class="q-gutter-md">
      <div>
        <label class="text-black text-bold q-mb-sm">Título</label>
        <q-input v-model="form.title" outlined dense required />
      </div>

      <div>
        <label class="text-black text-bold q-mb-sm">Descrição</label>
        <q-input v-model="form.description" outlined dense type="textarea" autogrow />
      </div>

      <div>
        <label class="text-black text-bold q-mb-sm">Médico responsável</label>
        <q-input v-model="form.doctor" outlined dense required />
      </div>

      <div>
        <label class="text-black text-bold q-mb-sm">Data</label>
        <q-input v-model="form.date" type="date" outlined dense required />
      </div>

      <div>
        <label class="text-black text-bold q-mb-sm">Local</label>
        <q-input v-model="form.location" outlined dense />
      </div>

      <div>
        <label class="text-black text-bold q-mb-sm">Observações</label>
        <q-input v-model="form.observations" outlined dense type="textarea" autogrow />
      </div>

      <div>
        <label class="text-black text-bold q-mb-sm">Substituir arquivo (opcional)</label>
        <q-input outlined dense readonly v-model="fileName" placeholder="Selecione um arquivo">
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

      <div class="row justify-end">
        <q-btn
          label="Salvar alterações"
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

import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter, useRoute } from 'vue-router'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()

const token = localStorage.getItem('authToken')

/*const API_URL =
  window.location.hostname ===
  'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net/api/HealthHistory/Therapies'
*/
const form = ref({
  title: '',
  description: '',
  doctor: '',
  date: '',
  location: '',
  observations: '',
  userEmail: '',
  file: null,
})

const fileName = ref('')
const fileInput = ref(null)

function triggerFileInput() {
  fileInput.value.click()
}

function onFileChange(event) {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      $q.notify({ type: 'negative', message: 'Arquivo deve ter no máximo 5MB' })
      return
    }
    fileName.value = file.name
    form.value.file = file
  }
}

onMounted(async () => {
  const id = route.params.id
  try {
    const res = await HealthHistoryServices.GetTherapyById(id, token)
    const data = res.data

    form.value.title = data.title
    form.value.description = data.description
    form.value.doctor = data.doctor
    form.value.date = data.date?.split('T')[0]
    form.value.location = data.location
    form.value.observations = data.observations
    form.value.userEmail = data.userEmail
    fileName.value = data.file || ''
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao carregar terapia' })
    router.back()
  }
})

async function updateTherapy() {
  const id = route.params.id
  try {
    await HealthHistoryServices.UpdateTherapy(id, form.value, form.value.file, token)

    $q.notify({ type: 'positive', message: 'Terapia atualizada com sucesso!' })
    router.push('/health-history/therapies')
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao atualizar terapia' })
  }
}
</script>

<style scoped>
.hidden {
  display: none;
}
</style>
