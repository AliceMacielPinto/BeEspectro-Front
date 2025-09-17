<template>
  <q-page padding>
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-md">
      <q-btn
        flat
        dense
        icon="arrow_back"
        label="Voltar"
        @click="$router.push('/health-history/treatments')"
      />
    </div>

    <!-- Título -->
    <h6 class="text-primary text-bold q-mb-xl">EDITAR TRATAMENTO</h6>

    <!-- Formulário -->
    <q-form @submit.prevent="updateTreatment" class="q-gutter-md">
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
        <label class="text-black text-bold">Data de Início</label>
        <q-input v-model="form.startDate" type="date" outlined dense required />
      </div>

      <div>
        <label class="text-black text-bold">Data de Fim</label>
        <q-input v-model="form.endDate" type="date" outlined dense />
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
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter, useRoute } from 'vue-router'
import HealthHistoryServices from 'src/services/HealthHistoryService'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()

const token = localStorage.getItem('authToken')

const form = ref({
  title: '',
  description: '',
  doctor: '',
  startDate: '',
  endDate: '',
  observations: '',
  userEmail: '',
  file: null,
})

const fileName = ref('')
const fileInput = ref(null)

function triggerFileInput() {
  if (fileInput.value) fileInput.value.click()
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
    const res = await HealthHistoryServices.GetTreatmentById(id, token)
    const data = res.data

    form.value.title = data.title
    form.value.description = data.description
    form.value.doctor = data.doctor
    form.value.startDate = data.startDate?.split('T')[0]
    form.value.endDate = data.endDate?.split('T')[0] || ''
    form.value.observations = data.observations
    form.value.userEmail = data.userEmail
    fileName.value = data.file || ''
  } catch {
    $q.notify({ type: 'negative', message: 'Erro ao carregar tratamento' })
    router.back()
  }
})

async function updateTreatment() {
  const id = route.params.id
  try {
    await HealthHistoryServices.UpdateTreatment(id, form.value, form.value.file, token)

    $q.notify({ type: 'positive', message: 'Tratamento atualizado com sucesso!' })
    router.push('/health-history/treatments')
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: `Erro ao atualizar tratamento: ${error.response?.data?.error || error.message}`,
    })
  }
}
</script>

<style scoped>
.hidden {
  display: none;
}
</style>
