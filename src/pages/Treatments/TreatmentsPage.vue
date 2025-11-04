<template>
  <q-page class="visualizar-tratamento-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">DETALHES DO TRATAMENTO</div>
    </div>

    <!-- Loader -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
    </div>

    <!-- Conteúdo do tratamento -->
    <div v-else-if="tratamento">
      <q-card class="q-pa-none shadow-2 rounded-borders bg-grey-1">
        <!-- Imagem de capa -->
        <q-img :src="tratamento.file" class="treatment-cover" spinner-color="primary">
          <div
            class="absolute-bottom bg-primary bg-opacity-50 text-white text-h6 text-center q-pa-sm"
          >
            {{ tratamento.title }}
          </div>
        </q-img>

        <div class="q-pa-md">
          <!-- Local e Data -->
          <div class="row q-col-gutter-md q-mb-md">
            <div class="col-12 col-md-6">
              <q-icon name="event" color="primary" size="20px" class="q-mr-sm" />
              <span class="text-body1">
                {{ formatarData(tratamento.startDate) }} - {{ formatarData(tratamento.endDate) }}
              </span>
            </div>
          </div>

          <!-- Descrição -->
          <div class="q-mb-md">
            <div class="text-subtitle2 text-bold q-mb-xs">Descrição</div>
            <div class="text-body2 text-grey-8">{{ tratamento.description }}</div>
          </div>

          <!-- Informações Extras -->
          <div v-if="tratamento.extraInfos" class="q-mb-md">
            <div class="text-subtitle2 text-bold q-mb-xs">Informações Extras</div>
            <div class="text-body2 text-grey-8">{{ tratamento.extraInfos }}</div>
          </div>
        </div>
      </q-card>
    </div>

    <!-- Caso não encontre -->
    <div v-else class="text-center text-grey q-mt-lg">Tratamento não encontrado.</div>
  </q-page>
</template>

<script>
import { useRoute } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'VisualizarTratamentoPage',
  data() {
    return {
      tratamento: null,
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
      const response = await BeEspectroService.GetTreatment(id)
      this.tratamento = response.data || null
    } catch (err) {
      console.error(err)
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar tratamento.' })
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
.visualizar-tratamento-page {
  min-height: 100vh;
}

.treatment-cover {
  height: 220px;
  object-fit: cover;
}
</style>
