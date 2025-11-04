<template>
  <q-page class="visualizar-evento-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">DETALHES DO EVENTO</div>
    </div>

    <!-- Loader -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
    </div>

    <!-- Conteúdo do evento -->
    <div v-else-if="evento">
      <q-card class="q-pa-none shadow-2 rounded-borders bg-grey-1">
        <!-- Imagem de capa -->
        <q-img :src="evento.file" class="event-cover" spinner-color="primary">
          <div
            class="absolute-bottom bg-primary bg-opacity-50 text-white text-h6 text-center q-pa-sm"
          >
            {{ evento.title }}
          </div>
        </q-img>

        <div class="q-pa-md">
          <!-- Local e Data -->
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-6">
              <q-icon
                name="place"
                :style="{ backgroundColor: 'var(--system-color)' }"
                size="20px"
                class="q-mr-sm"
              />
              <span class="text-body1">{{ evento.localization }}</span>
            </div>
            <div class="col-12 col-md-6">
              <q-icon
                name="event"
                :style="{ backgroundColor: 'var(--system-color)' }"
                size="20px"
                class="q-mr-sm"
              />
              <span class="text-body1">
                {{ formatarData(evento.startDate) }} - {{ formatarData(evento.endDate) }}
              </span>
            </div>
          </div>

          <!-- Descrição -->
          <div class="q-mb-md">
            <div class="text-subtitle2 text-bold q-mb-xs">Descrição</div>
            <div class="text-body2 text-grey-8">{{ evento.description }}</div>
          </div>

          <!-- Informações Extras -->
          <div v-if="evento.extraInfos" class="q-mb-md">
            <div class="text-subtitle2 text-bold q-mb-xs">Informações Extras</div>
            <div class="text-body2 text-grey-8">{{ evento.extraInfos }}</div>
          </div>

          <!-- Organizador -->
          <div class="q-mb-md">
            <div class="text-subtitle2 text-bold q-mb-xs">Organizador</div>
            <div class="text-body2">{{ evento.organizer }}</div>
          </div>
        </div>
      </q-card>
    </div>

    <!-- Caso não encontre -->
    <div v-else class="text-center text-grey q-mt-lg">Evento não encontrado.</div>
  </q-page>
</template>

<script>
import { useRoute } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'VisualizarEventoPage',
  data() {
    return {
      evento: null,
      loading: true,
    }
  },
  setup() {
    const route = useRoute()
    return { route }
  },
  async mounted() {
    try {
      const id = this.route.params.id
      this.loading = true
      const response = await BeEspectroService.GetEvent(id)
      this.evento = response.data || null
    } catch (err) {
      console.error(err)
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar evento.' })
    } finally {
      this.loading = false
    }
  },
  methods: {
    formatarData(dateStr) {
      if (!dateStr) return ''

      // Supondo que a data venha no formato DD/MM/YYYY
      const partes = dateStr.split('/')
      if (partes.length === 3) {
        const [dia, mes, ano] = partes
        const date = new Date(`${ano}-${mes}-${dia}T00:00:00`)
        return date.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      }

      return dateStr // fallback, caso venha num formato diferente
    },
  },
}
</script>

<style scoped>
.visualizar-evento-page {
  min-height: 100vh;
}

.event-cover {
  height: 220px;
  object-fit: cover;
}
</style>
