<template>
  <q-card
    class="bg-grey-3"
    style="border-radius: 8px; position: relative; overflow: visible; margin-bottom: 20px"
  >
    <!-- Botão de anexo sobreposto -->
    <q-btn
      v-if="activity.attachment"
      dense
      flat
      class="q-px-sm"
      style="
        position: absolute;
        top: -18px;
        left: 12px;
        border: 1px solid #2196f3;
        border-radius: 6px;
        z-index: 10;
      "
      @click="openAttachment"
    >
      <span class="text-primary text-bold">VER ANEXO</span>
      <q-icon name="attach_file" color="primary" size="16px" class="q-ml-xs" />
    </q-btn>

    <!-- Conteúdo principal -->
    <q-card-section class="custom-content">
      <!-- Nome + Status + Botão -->
      <div class="row items-center justify-between q-mb-md">
        <!-- Nome -->
        <div class="text-subtitle1 text-bold text-primary">
          {{ activity.name }}
        </div>

        <!-- Status -->
        <div class="row items-center q-gutter-sm">
          <span v-if="activity.isCompleted" class="text-positive text-bold"> Concluída </span>
          <span v-else class="text-orange-7 text-bold"> Pendente </span>

          <!-- Botão rápido -->
          <q-btn
            dense
            flat
            round
            :color="activity.isCompleted ? 'green' : 'orange'"
            :icon="activity.isCompleted ? 'check_circle' : 'radio_button_unchecked'"
            @click="toggleCompleted"
          />
        </div>
      </div>

      <!-- Data e horário -->
      <div class="line-item">
        � �
        {{ formatDate(activity.date) }} às ⏰
        {{ formatTime(activity.time) }}
      </div>

      <!-- Tempo restante -->
      <div class="line-item text-grey-7">
        {{ timeUntil(activity.date, activity.time, activity.durationMinutes) }}
      </div>

      <!-- Observações -->
      <div v-if="activity.observations" class="line-item text-grey-7">
        {{ activity.observations }}
      </div>

      <!-- Profissional -->
      <div v-if="activity.professional" class="line-item text-grey-7">
        � �
        {{ activity.professional }}
      </div>

      <!-- Local -->
      <div v-if="activity.location" class="line-item text-grey-7">
        � �
        {{ activity.location }}
      </div>
    </q-card-section>

    <!-- Ações -->
    <q-card-actions align="right" class="q-gutter-sm q-pt-none">
      <q-btn
        flat
        color="primary"
        icon="edit"
        label="EDITAR"
        no-caps
        @click="$emit('edit', activity)"
      />
      <q-btn
        flat
        color="grey-7"
        icon="delete"
        label="EXCLUIR"
        no-caps
        @click="$emit('delete', activity.activityId)"
      />
    </q-card-actions>
  </q-card>
</template>

<script setup>
import { useQuasar } from 'quasar'
import ActivityService from 'src/services/ActivityServices'

const props = defineProps({
  activity: { type: Object, required: true },
})

const emit = defineEmits(['edit', 'delete', 'updated'])
const $q = useQuasar()

// helpers
const formatDate = (date) => new Date(date).toLocaleDateString('pt-BR')
const formatTime = (time) => {
  if (!time) return ''
  if (typeof time === 'string') return time.substring(0, 5)
  if (typeof time === 'object' && time?.hours !== undefined) {
    return `${String(time.hours).padStart(2, '0')}:${String(time.minutes || 0).padStart(2, '0')}`
  }
  return ''
}

// Monta datetime
const buildStart = (date, time) => {
  if (!date || !time) return null
  const d = new Date(date)
  if (typeof time === 'string') {
    const [h, m = '0'] = time.split(':')
    d.setHours(Number(h), Number(m), 0, 0)
  } else if (typeof time === 'object' && time?.hours !== undefined) {
    d.setHours(time.hours, time.minutes || 0, 0, 0)
  }
  return d
}

// Tempo até a atividade
const timeUntil = (date, time, durationMinutes = 30) => {
  const start = buildStart(date, time)
  if (!start) return ''
  const end = new Date(start.getTime() + (Number(durationMinutes) || 30) * 60000)
  const now = new Date()

  if (now >= end) return 'Encerrada'
  if (now >= start && now < end) {
    const minsLeft = Math.max(1, Math.round((end - now) / 60000))
    return minsLeft >= 60
      ? `Em andamento — termina em ${Math.floor(minsLeft / 60)}h${minsLeft % 60 ? ' ' + (minsLeft % 60) + 'min' : ''}`
      : `Em andamento — termina em ${minsLeft} min`
  }

  const diffMs = start - now
  const days = Math.floor(diffMs / 86400000)
  const hours = Math.floor((diffMs % 86400000) / 3600000)
  const minutes = Math.floor((diffMs % 3600000) / 60000)

  // ajuste solicitado
  if (days > 1) {
    return `Faltam ${days} dias`
  }
  if (days === 1) {
    return `Faltam 1 dia${hours ? ' e ' + hours + 'h' : ''}`
  }
  if (hours > 0) {
    return `Faltam ${hours} hora(s)${minutes ? ' e ' + minutes + 'min' : ''}`
  }
  return `Faltam ${Math.max(1, minutes)} min`
}

// abrir anexo
const openAttachment = () => {
  if (!props.activity.attachment) return
  const baseUrl =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  window.open(`${baseUrl}/${props.activity.attachment}`, '_blank')
}

// alternar status
const toggleCompleted = async () => {
  try {
    const newStatus = !props.activity.isCompleted
    await ActivityService.ToggleCompleted(props.activity.activityId, newStatus)
    $q.notify({
      type: 'positive',
      message: newStatus ? 'Atividade marcada como realizada' : 'Atividade marcada como pendente',
    })
    emit('updated')
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao atualizar atividade' })
  }
}
</script>

<style scoped>
.custom-content {
  margin-top: 28px;
}
.line-item {
  margin-bottom: 10px;
  line-height: 1.6;
}
</style>
