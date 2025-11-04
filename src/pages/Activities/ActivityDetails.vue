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

    <div v-if="activity">
      <!-- Card principal -->
      <q-card
        class="q-mb-md bg-grey-2"
        style="border-radius: 12px; position: relative; overflow: visible"
      >
        <!-- Botão de anexo sobreposto -->
        <q-btn
          v-if="activity.attachment"
          dense
          flat
          color="blue"
          class="q-px-sm"
          style="
            position: absolute;
            top: -12px;
            left: 12px;
            border: 1px solid #2196f3;
            border-radius: 6px;
            z-index: 10;
          "
          @click="openFile(activity.attachment)"
        >
          <span class="text-primary text-bold">VISUALIZAR</span>
          <q-icon name="search" color="primary" size="16px" class="q-ml-xs" />
        </q-btn>

        <!-- Conteúdo -->
        <q-card-section>
          <h5 class="text-primary text-bold q-mb-md">{{ activity.name }}</h5>
          <div class="text-body1 q-mb-sm">
            📅
            <strong>{{ formatDate(activity.date) }}</strong>
          </div>
          <div class="text-body1 q-mb-sm">
            ⏰
            <strong>{{ formatTime(activity.time) }}</strong>
          </div>
          <div class="text-body1 q-mb-sm">
            ⏳
            <strong>{{ activity.durationMinutes }} min</strong>
          </div>
          <div class="text-body1 q-mb-sm">
            📝
            {{ activity.observations }}
          </div>
          <div v-if="activity.professional" class="text-body1 q-mb-sm">
            󰟻
            {{ activity.professional }}
          </div>
          <div v-if="activity.location" class="text-body1 q-mb-sm">
            📍
            {{ activity.location }}
          </div>
        </q-card-section>

        <!-- Status -->
        <q-separator />
        <q-card-section class="row items-center justify-between">
          <div>
            <q-icon
              :name="activity.isCompleted ? 'check_circle' : 'radio_button_unchecked'"
              :color="activity.isCompleted ? 'green' : 'grey'"
              size="28px"
            />
            <span class="text-body1 q-ml-sm">
              {{ activity.isCompleted ? 'Atividade realizada' : 'Atividade pendente' }}
            </span>
          </div>
          <q-btn
            color="primary"
            :label="activity.isCompleted ? 'Desmarcar' : 'Concluir'"
            @click="toggleCompleted"
          />
        </q-card-section>

        <!-- Comentário -->
        <q-card-section>
          <q-input v-model="comment" outlined dense type="textarea" label="Comentário" />
          <q-btn color="positive" label="Salvar Comentário" class="q-mt-sm" @click="saveComment" />
        </q-card-section>

        <!-- Ações -->
        <q-separator />
        <q-card-actions align="right" class="q-gutter-sm">
          <q-btn
            flat
            :style="{ backgroundColor: 'var(--system-color)' }"
            icon="edit"
            label="EDITAR"
            no-caps
            @click="router.push(`/activities/form/${activity.activityId}`)"
          />
          <q-btn
            flat
            color="grey-7"
            icon="delete"
            label="EXCLUIR"
            no-caps
            @click="confirmDelete(activity.activityId)"
          />
        </q-card-actions>
      </q-card>
    </div>

    <!-- Caso não encontre -->
    <div v-else class="text-center text-grey q-mt-xl">Atividade não encontrada.</div>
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

const activity = ref(null)
const comment = ref('')

// carregar detalhe
const loadActivity = async () => {
  try {
    const res = await ActivityService.GetActivity(route.params.id)
    activity.value = res.data
    comment.value = res.data.completionComment || ''
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar atividade' })
  }
}

// concluir ou desfazer
const toggleCompleted = async () => {
  try {
    const newStatus = !activity.value.isCompleted
    const res = await ActivityService.ToggleCompleted(
      activity.value.activityId,
      newStatus,
      comment.value,
    )
    activity.value = res.data.activity
    $q.notify({
      type: 'positive',
      message:
        res.data.message || (newStatus ? 'Atividade concluída' : 'Atividade marcada como pendente'),
    })
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar status' })
  }
}

// salvar comentário
const saveComment = async () => {
  try {
    const res = await ActivityService.ToggleCompleted(
      activity.value.activityId,
      activity.value.isCompleted,
      comment.value,
    )
    activity.value = res.data.activity
    $q.notify({ type: 'positive', message: 'Comentário salvo com sucesso!' })
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao salvar comentário' })
  }
}

// excluir atividade
const confirmDelete = (id) => {
  $q.dialog({
    title: 'Confirmação',
    message: 'Deseja realmente excluir esta atividade?',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await ActivityService.DeleteActivity(id)
      $q.notify({ type: 'positive', message: 'Atividade removida com sucesso!' })
      router.push('/activities')
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Erro ao excluir atividade' })
    }
  })
}

// abrir arquivo
const openFile = (file) => {
  if (!file) return
  const cleanFile = file.replace(/^uploads[\\/]/, '')
  const baseUrl =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  window.open(`${baseUrl}/${cleanFile}`, '_blank')
}

const formatDate = (date) => new Date(date).toLocaleDateString('pt-BR')
const formatTime = (time) => {
  if (!time) return ''
  const [h, m] = time.split(':')
  return `${h}:${m}`
}

onMounted(() => {
  loadActivity()
})
</script>
