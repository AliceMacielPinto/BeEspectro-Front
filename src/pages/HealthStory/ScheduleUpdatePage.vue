<template>
  <q-page class="q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">Detalhes da Consulta</div>
    </div>

    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner size="40px" color="primary" />
    </div>

    <div v-else-if="consulta">
      <q-card flat bordered class="q-pa-md q-mb-md">
        <div class="text-subtitle1 text-weight-bold q-mb-md">
          Paciente: {{ consulta.pacienteNome }}
        </div>

        <div class="q-mb-sm">
          <span class="text-bold">Data e Hora:</span>
          {{ formatarData(consulta.dataHora) }}
        </div>

        <div class="q-mb-sm">
          <span class="text-bold">Local:</span>
          {{ consulta.local || '—' }}
        </div>

        <div class="q-mb-sm">
          <span class="text-bold">Observação:</span>
          {{ consulta.observacao || '—' }}
        </div>

        <!-- Status -->
        <div class="q-mt-md">
          <span class="text-bold">Status:</span>

          <!-- Para médico: select -->
          <div v-if="isMedico" class="q-mt-sm">
            <q-select
              v-model="status"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              outlined
              dense
              style="max-width: 250px"
              emit-value
              map-options
              label="Selecione o status"
            />
          </div>

          <!-- Para paciente: badge -->
          <div v-else class="q-mt-sm">
            <q-badge
              :color="badgeColor(consulta.status)"
              :label="consulta.status"
              class="q-pa-xs text-bold"
            />
          </div>
        </div>
      </q-card>

      <q-btn
        v-if="isMedico"
        label="Salvar"
        :style="{ backgroundColor: 'var(--system-color)' }"
        class="full-width"
        :loading="salvando"
        @click="atualizarStatus"
      />
    </div>

    <div v-else class="text-grey text-center q-mt-lg">Consulta não encontrada.</div>
  </q-page>
</template>

<script>
import DoctorService from 'src/services/DoctorService'

export default {
  name: 'ConsultaDetalhes',
  data() {
    return {
      consulta: null,
      loading: false,
      salvando: false,
      status: '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
      statusOptions: [
        { label: 'Aguardando Aprovação', value: 'Aguardando Aprovação' },
        { label: 'Confirmada', value: 'Confirmada' },
        { label: 'Cancelada', value: 'Cancelada' },
      ],
    }
  },
  computed: {
    isMedico() {
      return this.userType === 5
    },
  },
  mounted() {
    this.carregarConsulta()
  },
  methods: {
    async carregarConsulta() {
      this.loading = true
      try {
        const id = Number(this.$route.params.id)
        const resp = await DoctorService.GetConsulta(id)

        const dados = Array.isArray(resp.data) ? resp.data[0] : resp.data
        this.consulta = dados
        this.status = dados.status
        console.log('CONSULTA CARREGADA:', dados)
      } catch (err) {
        console.error('Erro ao carregar consulta', err)
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar consulta.' })
      } finally {
        this.loading = false
      }
    },

    async atualizarStatus() {
      if (!this.status) {
        this.$q.notify({ type: 'warning', message: 'Selecione um status.' })
        return
      }
      this.salvando = true
      try {
        await DoctorService.UpdateConsultaStatus(this.consulta.id, this.status)
        this.$q.notify({ type: 'positive', message: 'Status atualizado!' })
        this.$router.back()
      } catch (err) {
        console.error('Erro ao atualizar status', err)
        this.$q.notify({ type: 'negative', message: 'Não foi possível atualizar o status.' })
      } finally {
        this.salvando = false
      }
    },

    formatarData(dataHora) {
      if (!dataHora) return '—'
      const d = new Date(dataHora)
      return d.toLocaleDateString('pt-BR', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    },

    badgeColor(status) {
      const s = (status || '').toLowerCase()
      if (s.includes('confirmada')) return 'green'
      if (s.includes('cancelada')) return 'red'
      return 'orange'
    },
  },
}
</script>

<style scoped>
.text-bold {
  font-weight: 600;
}
</style>
