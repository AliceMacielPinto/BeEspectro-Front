<template>
  <q-page class="q-pa-md bg-grey-1">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.push('/home')" />
      <div class="text-h6 q-ml-sm">CALENDÁRIO</div>
    </div>

    <!-- Navegação de Mês/Dia/Semana -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat dense icon="chevron_left" @click="prevPeriod" />
        <q-badge
          :style="{ backgroundColor: 'var(--system-color)' }"
          class="text-subtitle1 q-pa-sm"
          >{{ periodLabel }}</q-badge
        >
        <q-btn flat dense icon="chevron_right" @click="nextPeriod" />
      </div>

      <q-btn-toggle
        v-model="viewMode"
        toggle-color="primary"
        rounded
        unelevated
        :options="[
          { label: 'M', value: 'month' },
          { label: 'S', value: 'week' },
          { label: 'D', value: 'day' },
        ]"
      />
    </div>

    <!-- MENSAL -->
    <div v-if="viewMode === 'month'">
      <div class="calendar-grid q-mb-md">
        <div v-for="day in monthDays" :key="day.date" class="day-cell">
          <div
            :class="['day-number', day.isToday ? 'bg-primary text-white' : '']"
            :style="{
              backgroundColor: day.hasEvent ? day.color : '',
              color: day.hasEvent ? getTextColor(day.color) : '',
            }"
          >
            {{ day.day }}
          </div>
        </div>
      </div>
    </div>

    <!-- SEMANAL -->
    <div v-else-if="viewMode === 'week'">
      <div class="week-grid q-mb-md">
        <div class="time-col">
          <div v-for="hour in hours" :key="hour" class="hour-cell">{{ hour }}</div>
        </div>

        <div class="days-col">
          <div class="days-header row">
            <div v-for="(day, index) in weekDays" :key="day" class="day-header">
              <div class="day-letter">{{ day }}</div>
              <div class="day-number-week">{{ weekDates[index].getDate() }}</div>
            </div>
          </div>

          <div class="days-body">
            <div v-for="hour in hours" :key="hour" class="hour-row row">
              <div v-for="day in weekDays" :key="day + hour" class="day-hour-cell"></div>
            </div>
            <div
              v-for="event in weekEvents"
              :key="event.id || event.title + event.startDate"
              class="event"
              :style="getEventStyle(event)"
              @click="openEventDetails(event)"
            >
              {{ event.title }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- DIÁRIO -->
    <div v-else>
      <div class="daily-header text-primary q-mb-sm">
        {{ currentDayLabel }}
      </div>
      <div class="daily-grid">
        <div v-for="hour in hours" :key="hour" class="hour-row-daily">
          <div class="hour-label">{{ hour }}:00</div>
          <div class="hour-line"></div>
        </div>
        <div
          v-for="event in dailyEvents"
          :key="event.id || event.title + event.startDate"
          class="event-daily"
          :style="getDailyEventStyle(event)"
          @click="openEventDetails(event)"
        >
          <div class="text-bold">{{ event.title }}</div>
          <div class="text-caption">{{ event.location }}</div>
        </div>
      </div>
    </div>

    <!-- DIALOG COM DETALHES DO EVENTO -->
    <q-dialog v-model="showEventDialog" persistent transition-show="scale" transition-hide="scale">
      <q-card class="q-pa-md" style="min-width: 400px; border-radius: 12px">
        <!-- Cabeçalho -->
        <q-card-section class="row items-center q-pb-none">
          <q-icon name="event" size="32px" color="primary" />
          <div class="text-h6 text-primary q-ml-sm">Detalhes do Evento</div>
          <q-space />
          <q-btn
            dense
            flat
            round
            icon="close"
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            v-close-popup
          />
        </q-card-section>

        <!-- Corpo -->
        <q-card-section v-if="selectedEvent" class="q-mt-sm">
          <q-list dense bordered separator class="rounded-borders">
            <q-item>
              <q-item-section avatar>
                <q-icon name="title" color="primary" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-grey-7"
                  ><strong>{{ selectedEvent.title }}</strong></q-item-label
                >
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="place" color="primary" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-grey-7">{{ selectedEvent.localization }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="schedule" color="primary" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-grey-7"
                  >Início: {{ formatDate(selectedEvent.startDate) }}</q-item-label
                >
                <q-item-label caption class="text-grey-7"
                  >Fim: {{ formatDate(selectedEvent.endDate) }}</q-item-label
                >
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar>
                <q-icon name="notes" color="primary" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-grey-7">{{
                  selectedEvent.observation || 'Nenhuma observação'
                }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section avatar><q-icon name="people" color="primary" /> </q-item-section>
              <q-item-section>
                <q-item-label class="text-grey-7">{{
                  selectedEvent.participant || 'Nenhum participante'
                }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <!-- Rodapé -->
        <q-card-actions align="right" class="q-pt-none">
          <q-btn
            label="Fechar"
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            rounded
            v-close-popup
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Botão de Adicionar -->
    <div class="row justify-center q-mb-lg">
      <q-btn
        label="Adicionar Evento"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        rounded
        @click="$router.push('/eventoCalendario')"
      />
    </div>

    <!-- Cards de eventos do mês -->
    <div v-if="viewMode === 'month'" class="q-mt-md">
      <div
        v-for="event in monthEvents"
        :key="event.id || event.title + event.startDate"
        class="q-pa-sm q-mb-sm rounded-borders"
        :style="getContrastStyle(event)"
        @click="openEventDetails(event)"
      >
        <div class="text-subtitle2">{{ event.title }}</div>
        <div class="text-caption">
          {{ new Date(event.startDate).toLocaleDateString('pt-BR') }}
          <span v-if="event.endDate">
            - {{ new Date(event.endDate).toLocaleDateString('pt-BR') }}</span
          >
        </div>
        <div class="text-caption">
          {{
            new Date(event.startDate).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
            })
          }}
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import CalendarServices from 'src/services/CalendarServices'
import ActivityService from 'src/services/ActivityServices' // NOVO
//import { event } from 'quasar'

// ---------- Estados ----------
const viewMode = ref('month')
const today = new Date()
const currentMonth = ref(today.getMonth())
const currentYear = ref(today.getFullYear())
const currentDate = ref(today)
const events = ref([])
// ---------- Configurações ----------
const hours = ref(['06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18'])
const weekDaysLetters = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const monthNames = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

const showEventDialog = ref(false)
const selectedEvent = ref(null)

const openEventDetails = (event) => {
  // encontra o evento original pelo título ou id
  const original = events.value.find((e) => e.id === event.id)
  selectedEvent.value = original || event
  showEventDialog.value = true
  console.log('selected event: ', selectedEvent.value)
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ---------- Computeds ----------
const monthDays = computed(() => {
  const daysInMonth = new Date(currentYear.value, currentMonth.value + 1, 0).getDate()
  const result = []
  for (let i = 1; i <= daysInMonth; i++) {
    const dateObj = new Date(currentYear.value, currentMonth.value, i)

    // verificar eventos neste dia
    const eventDay = events.value.find((e) => {
      const start = new Date(e.startDate)
      return start.toDateString() === dateObj.toDateString()
    })

    result.push({
      day: i,
      date: dateObj,
      isToday: dateObj.toDateString() === today.toDateString(),
      hasEvent: !!eventDay,
      color: eventDay?.color || '',
    })
  }
  return result
})

const weekDates = computed(() => {
  const startOfWeek = new Date(currentDate.value)
  startOfWeek.setDate(currentDate.value.getDate() - currentDate.value.getDay()) // domingo
  return Array.from(
    { length: 7 },
    (_, i) =>
      new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + i),
  )
})

const weekDays = computed(() => weekDaysLetters)

// Label do período
const periodLabel = computed(() => {
  if (viewMode.value === 'month') {
    return `${monthNames[currentMonth.value]} ${currentYear.value}`
  }

  if (viewMode.value === 'week') {
    const start = weekDates.value[0]
    const end = weekDates.value[6]
    return `${start.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
    })} - ${end.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`
  }

  // modo dia
  return currentDate.value.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
})

// ---------- Eventos ----------
const weekEvents = computed(() => {
  return events.value
    .map((e) => {
      const start = new Date(e.startDate)
      const end = new Date(e.endDate)
      const dayIndex = weekDates.value.findIndex((d) => d.toDateString() === start.toDateString())
      if (dayIndex === -1) return null
      return {
        title: e.title,
        dayIndex,
        location: e.localization,
        start: start.getHours(),
        end: end.getHours(),
        color: e.color,
        observation: e.observation,
      }
    })
    .filter((e) => e !== null)
})

const dailyEvents = computed(() => {
  return events.value
    .filter((e) => {
      const start = new Date(e.startDate)
      return start.toDateString() === currentDate.value.toDateString()
    })
    .map((e) => {
      const start = new Date(e.startDate)
      const end = new Date(e.endDate)
      return {
        title: e.title,
        location: e.localization,
        start: start.getHours(),
        end: end.getHours(),
        color: e.color,
        observation: e.observation,
      }
    })
})

// ---------- Funções ----------
const getEventStyle = (event) => {
  const top = (event.start - 6) * 40
  const height = (event.end - event.start) * 40
  const left = (event.dayIndex / 7) * 100
  return `top:${top}px; left:${left}%; height:${height}px; width:13%; position:absolute; background:${event.color};`
}

const getDailyEventStyle = (event) => {
  const offsetTop = 20
  const marginBottom = 10
  const top = (event.start - 6) * 60 + offsetTop
  const height = (event.end - event.start) * 60 - marginBottom

  return `
    top:${top}px;
    height:${height}px;
    position:absolute;
    left:70px;
    right:10px;
    border-radius:8px;
    padding:6px;
    background:${event.color};
    color:${getTextColor(event.color)};
  `
}

const monthEvents = computed(() => {
  return events.value.filter((e) => {
    const start = new Date(e.startDate)
    return start.getMonth() === currentMonth.value && start.getFullYear() === currentYear.value
  })
})

// --- Função para contraste nos números do calendário ---
const getTextColor = (bgColor) => {
  const fallback = '#ffffff'
  let bg = (bgColor || fallback).trim()

  if (/^#?[0-9A-Fa-f]{3}$/.test(bg)) {
    bg =
      '#' +
      bg
        .replace('#', '')
        .split('')
        .map((ch) => ch + ch)
        .join('')
  }
  if (!bg.startsWith('#')) bg = fallback

  const hex = bg.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#000000' : '#ffffff'
}

// --- Ajuste contraste para os cards do mês ---
const getContrastStyle = (event) => {
  const fallback = '#e0e0e0'
  let bg = (event?.color || fallback).trim()

  if (/^#?[0-9A-Fa-f]{3}$/.test(bg)) {
    bg =
      '#' +
      bg
        .replace('#', '')
        .split('')
        .map((ch) => ch + ch)
        .join('')
  }
  if (!bg.startsWith('#')) bg = fallback

  const hex = bg.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  const textColor = luminance > 0.6 ? '#000000' : '#ffffff'

  return {
    background: bg,
    color: textColor,
    borderRadius: '8px',
  }
}

// Navegação entre períodos
const nextPeriod = () => {
  if (viewMode.value === 'month') {
    if (currentMonth.value === 11) {
      currentMonth.value = 0
      currentYear.value++
    } else currentMonth.value++
  } else if (viewMode.value === 'week') {
    currentDate.value = new Date(
      currentDate.value.getFullYear(),
      currentDate.value.getMonth(),
      currentDate.value.getDate() + 7,
    )
  } else if (viewMode.value === 'day') {
    currentDate.value = new Date(
      currentDate.value.getFullYear(),
      currentDate.value.getMonth(),
      currentDate.value.getDate() + 1,
    )
  }
}

const prevPeriod = () => {
  if (viewMode.value === 'month') {
    if (currentMonth.value === 0) {
      currentMonth.value = 11
      currentYear.value--
    } else currentMonth.value--
  } else if (viewMode.value === 'week') {
    currentDate.value = new Date(
      currentDate.value.getFullYear(),
      currentDate.value.getMonth(),
      currentDate.value.getDate() - 7,
    )
  } else if (viewMode.value === 'day') {
    currentDate.value = new Date(
      currentDate.value.getFullYear(),
      currentDate.value.getMonth(),
      currentDate.value.getDate() - 1,
    )
  }
}

// Label do dia atual
const currentDayLabel = computed(() => {
  return currentDate.value.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
})

onMounted(async () => {
  const email = localStorage.getItem('email')
  if (email) {
    try {
      const response = await CalendarServices.GetEventsByUser(email)

      const calendarEvents = response.data.map((ev) => ({
        ...ev,
        id: `evt-${ev.id || ev.title + ev.startDate}`,
        type: 'evento',
      }))

      const activitiesRes = await ActivityService.GetCalendarEventsByUser(email)

      const activityEvents = activitiesRes.data.map((a) => ({
        ...a,
        id: `act-${a.id || a.title + a.startDate}`,
        type: 'atividade',
      }))

      events.value = [...calendarEvents, ...activityEvents]

      console.log('eventos + atividades: ', events.value)
    } catch (err) {
      console.error('Erro ao buscar eventos/atividades:', err)
    }
  }
})
</script>

<style scoped>
.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
  text-align: center;
}
.day-cell {
  padding: 6px;
}
.day-number {
  width: 34px;
  height: 34px;
  line-height: 34px;
  margin: auto;
  border-radius: 50%;
  font-weight: 500;
}

/* Semanal */
.week-grid {
  display: flex;
  width: 100%;
  position: relative;
}
.time-col {
  width: 50px;
  text-align: right;
  padding-right: 2px;
}
.hour-cell {
  height: 40px;
  font-size: 12px;
  color: #777;
}
.days-col {
  flex: 1;
  position: relative;
}
.days-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-weight: bold;
  margin-bottom: 6px;
}
.day-letter {
  font-size: 13px;
}
.day-number-week {
  font-size: 12px;
  color: #666;
}
.days-body {
  position: relative;
  display: grid;
}
.hour-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  height: 40px;
  border-bottom: 1px solid #eee;
}
.day-hour-cell {
  border-left: 1px solid #eee;
}
.event {
  background: #bbdefb;
  border-radius: 6px;
  font-size: 11px;
  padding: 2px;
  text-align: center;
}

/* Diário */
.daily-grid {
  position: relative;
  padding-left: 10px;
}
.hour-label {
  position: absolute;
  left: 0;
  width: 40px;
  text-align: right;
  padding-right: 5px;
}
.event-daily {
  position: absolute;
  left: 45px;
  right: 10px;
  border-radius: 8px;
  padding: 4px;
}
.hour-row-daily {
  display: flex;
  align-items: flex-start; /* alinha no topo, não no meio */
  height: 60px;
  position: relative;
  padding-top: 10px; /* espaço entre label e evento */
}
.rounded-borders {
  border-radius: 8px;
  cursor: pointer;
  color: #fff;
}
.rounded-borders:hover {
  opacity: 0.9;
}

@media (min-width: 768px) {
  .daily-grid {
    padding-left: 20px;
  }
  .event-daily {
    left: 50px;
  }
}
</style>
