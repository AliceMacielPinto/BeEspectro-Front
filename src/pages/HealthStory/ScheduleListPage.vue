<template>
  <q-page class="consultas-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">Consultas</div>
    </div>

    <!-- Lista -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="consultas.length === 0" class="text-grey text-center q-mt-lg">
        Nenhuma consulta encontrada.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="consulta in consultas"
          :key="consulta.id"
          class="consulta-card row no-wrap items-center cursor-pointer"
          flat
          bordered
          :class="{ 'cursor-pointer': userType === 5 }"
          @click="userType === 5 && abrirConsulta(consulta.id)"
        >
          <!-- Conteúdo -->
          <div class="col q-pa-md">
            <div class="text-subtitle1 text-weight-bold">Dra. {{ consulta.nomeMedico }}</div>

            <div class="text-body2 text-grey-7">
              {{ consulta.especialidade }}
            </div>
            <!-- Badge de status -->
            <q-badge
              :color="consulta.status === 'confirmada' ? 'green' : 'orange'"
              align="top right"
              :label="consulta.status"
              class="q-ml-sm"
            />
            <div class="text-body2 text-weight-medium q-mt-sm">
              {{ consulta.hora }}
            </div>
          </div>

          <!-- Data -->
          <div
            class="date-box column items-center justify-center text-white"
            :style="{ backgroundColor: 'var(--system-color)' }"
          >
            <div class="text-h6">{{ consulta.dia }}</div>
            <div class="text-caption text-uppercase">{{ consulta.mes }}</div>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import DoctorService from 'src/services/DoctorService'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'ConsultasPage',
  data() {
    return {
      loading: false,
      consultas: [],
      userEmail: localStorage.getItem('email') || '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
    }
  },
  mounted() {
    this.carregarConsultas()
  },
  methods: {
    async carregarConsultas() {
      this.loading = true
      try {
        if (this.userType === 5) {
          // Usuário é médico
          const medicoResp = await BeEspectroService.getUser(this.userEmail)
          const medicoId = medicoResp.data?.id
          if (medicoId) {
            const resp = await DoctorService.GetConsultasByMedico(medicoId)
            this.consultas = await this.formatarConsultas(resp.data)
          } else {
            this.$q.notify({
              type: 'negative',
              message: 'Não foi possível encontrar o médico.',
            })
          }
        } else {
          // Usuário comum
          const user = await BeEspectroService.getUser(this.userEmail)
          const userId = user.data?.userId
          const resp = await DoctorService.GetConsultasByUser(userId)
          console.log('consulta: ', resp)
          this.consultas = await this.formatarConsultas(resp.data)
          console.log('consulta formatada: ', this.consultas)
        }
      } catch (err) {
        console.error(err)
        this.$q.notify({
          type: 'negative',
          message: 'Erro ao carregar consultas.',
        })
      } finally {
        this.loading = false
      }
    },

    async formatarConsultas(lista) {
      if (!Array.isArray(lista)) return []

      const meses = [
        'JAN',
        'FEV',
        'MAR',
        'ABR',
        'MAI',
        'JUN',
        'JUL',
        'AGO',
        'SET',
        'OUT',
        'NOV',
        'DEZ',
      ]

      // Faz requisições paralelas para obter o nome do médico
      const consultasFormatadas = await Promise.all(
        lista.map(async (c) => {
          let nomeMedico = ''
          let especialidade = ''

          try {
            const medico = await DoctorService.GetMedico(c.medicoId)
            nomeMedico = medico.data.name || ''
            especialidade = medico.data.specialty || ''
          } catch (err) {
            console.error('Erro ao buscar médico', c.medicoId, err)
            nomeMedico = 'Médico Desconhecido'
          }

          const data = new Date(c.dataHora)

          return {
            id: c.id,
            nomeMedico,
            especialidade,
            hora: data.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            dia: data.getDate(),
            mes: meses[data.getMonth()],
            cor: c.status === 'confirmada' ? 'bg-light-blue' : 'bg-grey',
            status: c.status,
          }
        }),
      )

      return consultasFormatadas
    },

    abrirConsulta(id) {
      if (this.userType === 5) {
        this.$router.push(`/atualizarConsulta/${id}`)
      }
    },
  },
}
</script>

<style scoped>
.consultas-page {
  min-height: 100vh;
}

.consulta-card {
  border-radius: 8px;
  overflow: hidden;
}

.date-box {
  width: 70px;
  height: 70px;
  font-weight: bold;
}

.bg-light-blue {
  background: #90caf9;
}

.bg-grey {
  background: #bdbdbd;
}
.q-badge {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}
</style>
