<template>
  <q-page class="eventos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">EVENTOS</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Novo Evento"
        @click="novoEvento"
      />
    </div>

    <!-- Campo de busca -->
    <div class="row q-mb-md">
      <q-input
        filled
        debounce="300"
        v-model="searchQuery"
        label="Buscar pelo título"
        dense
        clearable
        class="col-12"
      />
    </div>

    <!-- Botões de filtro -->
    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Todos os eventos"
        @click="carregarTodas"
      />
      <q-btn
        :flat="currentTab !== 'mine'"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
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
          v-for="evento in eventosFiltrados"
          :key="evento.id"
          class="event-card cursor-pointer"
          flat
          bordered
          @click="verEvento(evento.id)"
        >
          <!-- Imagem -->
          <q-img
            :src="evento.file || 'https://cdn.quasar.dev/img/mountains.jpg'"
            class="rounded-borders"
            spinner-color="primary"
            style="width: 100%; height: 180px"
            :ratio="16 / 9"
          />

          <!-- Conteúdo -->
          <div class="q-pa-sm">
            <div class="text-h6 text-primary q-mb-xs">{{ evento.title }}</div>
            <div class="text-subtitle2 text-grey-7">{{ evento.localization }}</div>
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
      searchQuery: '',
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
  computed: {
    eventosFiltrados() {
      if (!this.searchQuery) return this.eventos
      return this.eventos.filter((e) =>
        e.title?.toLowerCase().includes(this.searchQuery.toLowerCase()),
      )
    },
  },
}
</script>

<style scoped>
.eventos-page {
  min-height: 100vh;
}
.event-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.event-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.rounded-borders {
  border-radius: 12px;
  object-fit: cover;
}
</style>
