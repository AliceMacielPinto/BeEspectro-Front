<template>
  <q-page padding>
    <!--
�
�
 Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      @click="router.push('/education/menu')"
    />

    <h5 class="text-bold q-mb-md">Próximos Eventos</h5>

    <!--
�
�
 Lista de eventos -->
    <div v-if="events.length > 0">
      <q-card v-for="e in events" :key="e.id" class="q-mb-lg bg-grey-2 event-card">
        <!--
�
�
 Imagem de capa -->
        <q-img
          v-if="e.imageFile"
          :src="getImageUrl(e.imageFile)"
          alt="Imagem do evento"
          class="event-image"
        />

        <div class="row no-wrap">
          <!--
�
�
 Conteúdo -->
          <div class="col-9">
            <q-card-section>
              <!--
�
�
 Título e autor -->
              <div class="text-h6 text-primary">{{ e.title }}</div>
              <div class="text-caption text-grey">
                {{ e.author || 'Organização' }}
              </div>

              <!--
�
�
 Local -->
              <div class="text-body2 q-mt-xs">
                � �
                {{ e.eventLocation || 'Online' }}
              </div>

              <!--
�
�
 Data e hora -->
              <div class="text-body2 q-mt-xs text-weight-medium text-primary">
                � �
                {{ formatFullDateTime(e.eventDate, e.eventTime) }}
              </div>

              <!--
�
�
 Descrição -->
              <div class="q-mt-sm text-grey">
                {{ e.description }}
              </div>

              <!--
�
�
 Botão -->
              <div class="q-mt-md">
                <q-btn
                  v-if="e.url"
                  :style="{ backgroundColor: 'var(--system-color)' }"
                  label="Ver detalhes"
                  no-caps
                  rounded
                  unelevated
                  @click="openLink(e.url)"
                />
              </div>
            </q-card-section>
          </div>

          <!--
�
�
 Cartela de data -->
          <div class="col-3 flex flex-center">
            <div class="calendar-large">
              <div class="month">{{ formatMonth(e.eventDate) }}</div>
              <div class="day">{{ formatDay(e.eventDate) }}</div>
              <div class="year">{{ formatYear(e.eventDate) }}</div>
            </div>
          </div>
        </div>
      </q-card>
    </div>

    <!--
⚠
 Nenhum evento -->
    <div v-else class="text-center text-grey q-mt-xl">Nenhum evento futuro encontrado.</div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'

const router = useRouter()
const $q = useQuasar()
const events = ref([])

//  Carregar eventos
const loadEvents = async () => {
  try {
    const response = await EducationService.GetUpcomingEducations()
    events.value = response.data || []
  } catch (err) {
    console.error(' ❌ Erro ao carregar eventos:', err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar eventos.' })
  }
}

//  Abrir link externo (corrigido)
const openLink = (url) => {
  if (!url) {
    $q.notify({ type: 'warning', message: 'Nenhum link disponível para este evento.' })
    return
  }

  // Remove espaços e garante protocolo
  const cleanUrl = url.trim()
  const validUrl =
    cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')
      ? cleanUrl
      : `https://${cleanUrl}`

  // Abre o link com proteção contra bloqueio de popup
  const newWindow = window.open(validUrl, '_blank', 'noopener,noreferrer')

  // Se o navegador bloquear o popup, avisa o usuário
  if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
    $q.notify({
      type: 'info',
      message: 'O link foi bloqueado pelo navegador. Permita pop-ups para o BeEspectro.',
    })
  }
}

//  Formatações de data
const formatMonth = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase()
}
const formatDay = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return isNaN(d) ? '' : d.getDate()
}
const formatYear = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return isNaN(d) ? '' : d.getFullYear()
}

//  Exibe data + hora em formato amigável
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

//  Caminho completo da imagem
const getImageUrl = (path) => {
  if (!path) return ''
  const baseUrl =
    window.location.hostname === 'localhost'
      ? 'https://localhost:7238'
      : 'https://beespectro-h6bpbyhah3g3dzhs.brazilsouth-01.azurewebsites.net'
  return path.startsWith('http') ? path : `${baseUrl}${path}`
}

onMounted(() => loadEvents())
</script>

<style scoped>
.event-card {
  border-radius: 12px;
  overflow: hidden;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.event-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.15);
}

.event-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.calendar-large {
  background: linear-gradient(135deg, #1976d2, #2196f3);
  color: white;
  border-radius: 12px;
  width: 100px;
  height: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
  text-align: center;
}

.calendar-large .month {
  font-size: 14px;
  font-weight: bold;
  text-transform: uppercase;
  margin-bottom: 2px;
}

.calendar-large .day {
  font-size: 40px;
  font-weight: 700;
  line-height: 1;
}

.calendar-large .year {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 2px;
}
</style>
