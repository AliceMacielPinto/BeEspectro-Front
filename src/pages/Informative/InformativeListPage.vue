<template>
  <q-page class="informativos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">INFORMATIVOS</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Novo Informativo"
        @click="novoInformativo"
      />
    </div>

    <!-- Campo de busca -->
    <div class="row q-mb-md">
      <q-input
        filled
        debounce="300"
        v-model="searchQuery"
        label="Buscar informativos pelo título"
        dense
        clearable
        class="col-12"
      />
    </div>

    <!-- Filtro de pesquisa -->
    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Todos os informativos"
        @click="carregarTodas"
      />
      <q-btn
        :flat="currentTab !== 'mine'"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Meus informativos"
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

    <!-- Lista de informativos -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="informativos.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum informativo encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="informativo in informativosFiltrados"
          :key="informativo.id"
          class="informativo-card cursor-pointer q-pa-md"
          flat
          @click="verInformativo(informativo.id)"
        >
          <!-- Badge -->
          <q-badge
            :style="{ backgroundColor: 'var(--system-color)' }"
            text-color="white"
            class="q-mb-sm type-badge"
            :label="informativo.typeOfFile || 'INFO'"
          />

          <!-- Conteúdo -->
          <div class="text-subtitle1 text-bold">{{ informativo.title }}</div>
          <div class="text-body2 text-grey-7 q-mt-xs">{{ informativo.subTitle }}</div>

          <!-- Autor/Fonte -->
          <div class="text-caption text-grey q-mt-sm">{{ informativo.author }}</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'InformativosPage',
  data() {
    return {
      informativos: [],
      loading: true,
      currentTab: 'all',
      userEmail: localStorage.getItem('email') || '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
      searchQuery: '',
    }
  },
  setup() {
    const router = useRouter()

    function novoInformativo() {
      router.push('/novoInformativo')
    }

    return { novoInformativo }
  },
  async mounted() {
    this.carregarTodas()
  },
  methods: {
    verInformativo(id) {
      if (this.currentTab === 'mine' || this.currentTab === 'pending') {
        this.$router.push(`/editarInformativo/${id}`)
      } else {
        this.$router.push(`/informativo/${id}`)
      }
    },
    async carregarPendentes() {
      this.currentTab = 'pending'
      this.loading = true
      try {
        const response = await BeEspectroService.GetWaitingAprovationInformatives()
        this.informativos = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar informativos pendentes.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
    async carregarTodas() {
      this.currentTab = 'all'
      this.loading = true
      try {
        const response = await BeEspectroService.GetApprovedInformative()
        this.informativos = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar informativos.' })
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
        const response = await BeEspectroService.GetAllInformativesByUser(this.userEmail)
        this.informativos = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar seus informativos.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
  },
  computed: {
    informativosFiltrados() {
      if (!this.searchQuery) return this.informativos
      return this.informativos.filter((info) =>
        info.title?.toLowerCase().includes(this.searchQuery.toLowerCase()),
      )
    },
  },
}
</script>

<style scoped>
.informativos-page {
  min-height: 100vh;
}

.informativo-card {
  border-radius: 12px;
  background-color: #f9f9f9;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.informativo-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.type-badge {
  border-radius: 2px !important; /* cantos quase retos */
  padding: 2px 6px; /* espaço interno pequeno */
  font-size: 0.75rem; /* fonte menor */
  height: 20px; /* altura fixa */
  min-width: 40px; /* largura mínima */
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
