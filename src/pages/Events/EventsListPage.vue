<template>
  <q-page class="eventos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">EVENTOS</div>
      </div>
      <q-btn color="primary" label="Novo Evento" @click="novoEvento" />
    </div>

    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        color="primary"
        label="Todos os eventos"
        @click="carregarTodas"
      />
      <q-btn
        :flat="currentTab !== 'mine'"
        color="primary"
        label="Meus eventos"
        @click="carregarMinhas"
      />
    </div>
    <!-- Lista de eventos -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="eventos.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum evento encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="evento in eventos"
          :key="evento.id"
          class="row no-wrap items-center q-pa-sm cursor-pointer"
          flat
          bordered
          @click="verEvento(evento.id)"
        >
          <!-- Imagem do evento -->
          <q-img
            :src="evento.file || 'https://cdn.quasar.dev/img/mountains.jpg'"
            width="60px"
            height="60px"
            class="rounded-borders q-mr-md"
            spinner-color="primary"
          />

          <!-- Conteúdo -->
          <div class="column">
            <div class="text-subtitle2 text-bold">{{ evento.title }}</div>
            <div class="text-body2 text-grey-8">{{ evento.localization }}</div>
            <div class="text-caption text-grey">{{ evento.startDate }}</div>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'EventosPage',
  data() {
    return {
      loading: false, // false para já mostrar exemplo
      eventos: [],
      userEmail: localStorage.getItem('email') || '',
    }
  },
  setup() {
    const router = useRouter()

    function novoEvento() {
      router.push('/novoEvento')
    }

    return { novoEvento }
  },
  async mounted() {
    this.carregarTodas()
  },
  methods: {
    verEvento(id) {
      if (this.currentTab === 'mine' || this.currentTab === 'pending') {
        this.$router.push(`/editarEvento/${id}`)
      } else {
        this.$router.push(`/evento/${id}`)
      }
    },
    async carregarTodas() {
      this.currentTab = 'all'
      this.loading = true
      try {
        const response = await BeEspectroService.GetAllEvents()
        console.log('EVENTOS: ', response.data)
        this.eventos = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar eventos.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
    async carregarMinhas() {
      if (!this.userEmail) {
        this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
        return
      }
      this.currentTab = 'mine'
      this.loading = true
      try {
        const response = await BeEspectroService.GetAllEventsByUser(this.userEmail)
        this.eventos = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar seus eventos.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.eventos-page {
  min-height: 100vh;
}
</style>
