<template>
  <q-card
    class="bg-grey-2 q-mb-lg event-card"
    style="border-radius: 10px; overflow: hidden; position: relative"
  >
    <!--
�
�
 Data destacada -->
    <div class="date-badge">
      <div class="month">{{ eventMonth }}</div>
      <div class="day">{{ eventDay }}</div>
    </div>

    <!--
�
�
 Imagem de capa -->
    <div v-if="event.imageFile" class="event-image">
      <img :src="getFullUrl(event.imageFile)" alt="Imagem do evento" />
    </div>

    <q-card-section>
      <!--
�
�
 Cabeçalho -->
      <div class="row items-center justify-between">
        <div>
          <div class="text-h6 text-primary">{{ event.title }}</div>
          <div class="text-caption text-grey">
            {{ event.author || 'Organização' }}
          </div>
        </div>
      </div>

      <!--
�
�
 Data e hora -->
      <div class="text-body2 q-mt-xs text-weight-medium text-primary">
        � �
        {{ formatFullDateTime(event.eventDate, event.eventTime) }}
      </div>

      <!--
�
�
 Local -->
      <div class="q-mt-xs text-body2 text-grey">
        <q-icon name="place" size="16px" color="primary" class="q-mr-xs" />
        {{ event.eventLocation || 'Online' }}
      </div>

      <!--
�
�
 Descrição -->
      <div class="q-mt-sm text-grey">
        {{ event.description }}
      </div>

      <!--
�
�
 Ações -->
      <div class="q-mt-md row justify-end q-gutter-sm">
        <q-btn
          v-if="event.url"
          color="primary"
          :label="event.fileType === 'Link' ? 'Acessar Evento' : 'Ver Detalhes'"
          no-caps
          rounded
          unelevated
          @click="openLink(event.url)"
        />

        <!--
✏
 Editar -->
        <q-btn
          v-if="isOwner"
          color="blue"
          flat
          dense
          icon="edit"
          label="Editar"
          no-caps
          @click="editEvent"
        />

        <!--
�
�
 Excluir -->
        <q-btn
          v-if="isOwner"
          color="negative"
          flat
          dense
          icon="delete"
          label="Excluir"
          no-caps
          @click="confirmDelete"
        />
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'

const { event } = defineProps({
  event: { type: Object, required: true },
})

const router = useRouter()
const $q = useQuasar()
const userEmail = localStorage.getItem('email') || 'teste@teste.com'

/*
�
�
 Identifica se o evento pertence ao usuário logado */
const isOwner = computed(() => {
  return event.createdBy?.toLowerCase() === userEmail.toLowerCase()
})

/*
�
�
 Redireciona para modo de edição */
const editEvent = () => {
  router.push({ name: 'education-register', query: { editId: event.id } })
}

/*
�
�
 Confirma e solicita exclusão */
const confirmDelete = () => {
  $q.dialog({
    title: 'Solicitar Exclusão',
    message:
      'Deseja realmente solicitar a exclusão deste evento? O pedido será analisado pela moderação.',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await EducationService.RequestDeleteEducation(event.id, userEmail)
      $q.notify({ type: 'positive', message: 'Solicitação de exclusão enviada para moderação.' })
    } catch (err) {
      console.error('Erro ao solicitar exclusão:', err)
      $q.notify({ type: 'negative', message: 'Erro ao solicitar exclusão.' })
    }
  })
}

/*
�
�
 Formatar data + hora completa */
const formatFullDateTime = (date, time) => {
  if (!date) return ''
  try {
    const formattedDate = new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
    const formattedTime = time ? `${time.substring(0, 5)}` : ''
    return formattedTime ? `${formattedDate} às ${formattedTime}` : formattedDate
  } catch {
    return ''
  }
}

/*
�
�
 “Save the date” */
const eventDay = computed(() => {
  if (!event.eventDate) return ''
  const d = new Date(event.eventDate)
  return isNaN(d) ? '' : d.getDate()
})

const eventMonth = computed(() => {
  if (!event.eventDate) return ''
  const d = new Date(event.eventDate)
  return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase()
})

/*
�
�
 Abrir link externo */
const openLink = (url) => {
  if (!url) return
  const cleanUrl = url.trim()
  const validUrl =
    cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')
      ? cleanUrl
      : `https://${cleanUrl}`

  const newWindow = window.open(validUrl, '_blank', 'noopener,noreferrer')
  if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
    alert('O navegador bloqueou o link. Permita pop-ups para o BeEspectro.')
  }
}

/*
�
�
 Construir URL da imagem */
const getFullUrl = (path) => {
  if (!path) return ''
  const base =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  return path.startsWith('http') ? path : `${base}${path}`
}
</script>

<style scoped>
.event-card {
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.event-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}

/*
�
�
 Imagem */
.event-image img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-bottom: 1px solid #ccc;
}

/*
�
�
 “Save the date” badge */
.date-badge {
  position: absolute;
  top: 50%;
  right: 20px;
  transform: translateY(-50%);
  width: 100px;
  height: 120px;
  background: white;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
  overflow: hidden;
  border: 2px solid #1976d2;
}

.date-badge .month {
  background: linear-gradient(135deg, #1976d2, #42a5f5);
  color: white;
  font-weight: bold;
  font-size: 16px;
  text-transform: uppercase;
  padding: 6px 0;
}

.date-badge .day {
  font-size: 46px;
  font-weight: 800;
  color: #1976d2;
  line-height: 1.1;
  margin-top: 10px;
}
</style>
