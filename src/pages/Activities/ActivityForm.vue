<template>
  <q-page padding>
    <!-- Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      class="q-mb-md"
      @click="router.push('/activities')"
    />

    <!-- Título -->
    <h5 class="text-primary text-bold q-mb-lg">
      {{ isEdit ? 'Editar Atividade' : 'Nova Atividade' }}
    </h5>

    <!-- Formulário -->
    <q-form @submit.prevent="saveActivity" class="q-gutter-md">
      <!-- Nome -->
      <q-input
        v-model="form.name"
        outlined
        dense
        label="Nome da atividade *"
        :rules="[(val) => !!val || 'Campo obrigatório']"
      />

      <!-- Data -->
      <q-input
        v-model="form.date"
        outlined
        dense
        type="date"
        label="Data *"
        :rules="[(val) => !!val || 'Campo obrigatório']"
      />

      <!-- Horário -->
      <q-input
        v-model="form.time"
        outlined
        dense
        type="time"
        label="Horário *"
        :rules="[(val) => !!val || 'Campo obrigatório']"
      />

      <!-- Duração -->
      <q-input
        v-model.number="form.durationMinutes"
        outlined
        dense
        type="number"
        label="Duração (minutos) *"
        :rules="[(val) => val > 0 || 'Informe a duração']"
      />

      <!-- Observações -->
      <q-input v-model="form.observations" outlined dense type="textarea" label="Observações *" />

      <!-- Profissional -->
      <q-input v-model="form.professional" outlined dense label="Profissional (opcional)" />

      <!-- Local -->
      <q-input v-model="form.location" outlined dense label="Local (opcional)" />

      <!-- Repetição -->
      <q-toggle v-model="form.repeatWeekly" label="Repetir semanalmente" color="primary" />

      <!-- Lembrete -->
      <q-select
        v-model="form.minutesBefore"
        outlined
        dense
        label="Lembrete"
        :options="reminderOptions"
        emit-value
        map-options
      />

      <!-- Seleção de Cor -->
      <q-select
        v-model="form.color"
        outlined
        dense
        label="Cor da Atividade"
        :options="colorOptions"
        emit-value
        map-options
      >
        <!-- Opções na lista -->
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

        <!-- Exibição da cor selecionada -->
        <template v-slot:selected-item="scope">
          <div class="row items-center no-wrap">
            <div
              :style="{
                backgroundColor: scope.opt.value,
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                marginRight: '8px',
              }"
            ></div>
            <span>{{ scope.opt.label }}</span>
          </div>
        </template>
      </q-select>

      <!-- Upload -->
      <q-file
        v-model="form.uploadFile"
        outlined
        dense
        label="Anexo (PDF/JPG/PNG até 5MB)"
        accept=".pdf,.jpg,.jpeg,.png"
        clearable
      >
        <template v-slot:append>
          <q-icon name="attach_file" color="primary" />
        </template>
      </q-file>

      <!-- Botões -->
      <div class="row justify-end q-gutter-sm">
        <q-btn label="Cancelar" color="grey" flat @click="router.push('/activities')" />
        <q-btn
          label="Salvar"
          color="primary"
          type="submit"
          class="q-px-md q-py-sm"
          style="border-radius: 20px"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import ActivityService from 'src/services/ActivityServices'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const isEdit = ref(false)
const form = ref({
  name: '',
  date: '',
  time: '',
  durationMinutes: 30,
  observations: '',
  professional: '',
  location: '',
  repeatWeekly: false,
  minutesBefore: null,
  color: '#a5d6a7', // cor padrão
  uploadFile: null,
  userEmail: localStorage.getItem('email') || 'joaquina@teste.com',
})

// opções de lembrete
const reminderOptions = [
  { label: 'Sem lembrete', value: null },
  { label: '15 minutos antes', value: 15 },
  { label: '1 hora antes', value: 60 },
  { label: '1 dia antes', value: 1440 },
]

// opções de cor
const colorOptions = [
  { label: 'Verde', value: '#A5D6A7' },
  { label: 'Azul', value: '#90CAF9' },
  { label: 'Amarelo', value: '#FFF59D' },
  { label: 'Salmão', value: '#EF9A9A' },
  { label: 'Lilás', value: '#CE93D8' },
  { label: 'Cinza', value: '#E0E0E0' },
]

// carregar dados para edição
onMounted(async () => {
  if (route.params.id) {
    isEdit.value = true
    try {
      const res = await ActivityService.GetActivity(route.params.id)
      form.value = {
        ...res.data,
        uploadFile: null, // limpa arquivo
      }
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Erro ao carregar atividade' })
    }
  }
})

// salvar
const saveActivity = async () => {
  try {
    const fd = new FormData()
    Object.entries(form.value).forEach(([k, v]) => {
      if (v !== null && v !== undefined) fd.append(k, v)
    })

    if (form.value.uploadFile) {
      fd.append('File', form.value.uploadFile)
    }

    if (isEdit.value) {
      await ActivityService.UpdateActivity(route.params.id, fd)
      $q.notify({ type: 'positive', message: 'Atividade atualizada com sucesso!' })
    } else {
      await ActivityService.CreateActivity(fd)
      $q.notify({ type: 'positive', message: 'Atividade criada com sucesso!' })
    }
    router.push('/activities')
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao salvar atividade' })
  }
}
</script>
