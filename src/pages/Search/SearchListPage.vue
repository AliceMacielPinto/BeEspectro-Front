<template>
  <q-page class="pesquisas-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">PESQUISAS</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Nova Pesquisa"
        @click="novaPesquisa"
      />
    </div>

    <!-- Campo de busca -->
    <div class="row q-mb-md">
      <q-input
        filled
        debounce="300"
        v-model="searchQuery"
        label="Buscar"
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
        label="Todas as pesquisas"
        @click="carregarTodas"
      />
      <q-btn
        :flat="currentTab !== 'mine'"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Minhas pesquisas"
        @click="carregarMinhas"
      />
      <q-btn
        v-if="userType === 5"
        :flat="currentTab !== 'pending'"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Aguardando aprovação"
        @click="carregarPendentes"
      />
    </div>

    <!-- Lista de pesquisas -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="pesquisas.length === 0" class="text-grey text-center q-mt-lg">
        Nenhuma pesquisa encontrada.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="pesquisa in pesquisasFiltradas"
          :key="pesquisa.id"
          class="pesquisa-card cursor-pointer q-pa-md"
          flat
          @click="verPesquisa(pesquisa.id)"
        >
          <!-- Badge -->
          <q-badge
            :style="{ backgroundColor: 'var(--system-color)' }"
            text-color="white"
            class="type-badge q-mb-sm"
            :label="pesquisa.typeOfFile || 'INFO'"
          />

          <!-- Conteúdo -->
          <div class="text-subtitle1 text-bold">{{ pesquisa.title }}</div>
          <div class="text-body2 text-grey-7 q-mt-xs">{{ pesquisa.subTitle }}</div>

          <!-- Autor/Fonte -->
          <div class="text-caption text-grey q-mt-sm">{{ pesquisa.author }}</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'PesquisasPage',
  data() {
    return {
      pesquisas: [],
      loading: true,
      currentTab: 'all',
      userEmail: localStorage.getItem('email') || '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
      searchQuery: '',
    }
  },
  setup() {
    const router = useRouter()

    function novaPesquisa() {
      router.push('/novaPesquisa')
    }

    return { novaPesquisa }
  },
  async mounted() {
    this.carregarTodas()
  },
  methods: {
    verPesquisa(id) {
      if (this.currentTab === 'mine' || this.currentTab === 'pending') {
        this.$router.push(`/editarPesquisa/${id}`)
      } else {
        this.$router.push(`/pesquisa/${id}`)
      }
    },
    async carregarPendentes() {
      this.currentTab = 'pending'
      this.loading = true
      try {
        const response = await BeEspectroService.GetWaitingAprovationSearches()
        this.pesquisas = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar pesquisas pendentes.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
    async carregarTodas() {
      this.currentTab = 'all'
      this.loading = true
      try {
        const response = await BeEspectroService.GetApprovedSearches()
        this.pesquisas = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar pesquisas.' })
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
        const response = await BeEspectroService.GetAllSearchesByUser(this.userEmail)
        this.pesquisas = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar suas pesquisas.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
  },
  computed: {
    pesquisasFiltradas() {
      if (!this.searchQuery) return this.pesquisas
      return this.pesquisas.filter((p) =>
        p.title.toLowerCase().includes(this.searchQuery.toLowerCase()),
      )
    },
  },
}
</script>

<style scoped>
.pesquisas-page {
  min-height: 100vh;
}

/* Card moderno */
.pesquisa-card {
  border-radius: 12px;
  background-color: #f9f9f9;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.pesquisa-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

/* Badge retangular */
.type-badge {
  border-radius: 2px !important;
  padding: 2px 6px;
  font-size: 0.75rem;
  height: 20px;
  min-width: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
