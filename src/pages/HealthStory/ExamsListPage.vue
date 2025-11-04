<template>
  <q-page class="informativos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">Exames</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Adicionar exame"
        @click="novoExame"
      />
    </div>

    <!-- Campo de busca -->
    <div class="row q-mb-md">
      <q-input
        filled
        debounce="300"
        v-model="searchQuery"
        label="Buscar exame pelo título"
        dense
        clearable
        class="col-12"
      />
    </div>

    <!-- Lista de exames -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
    </div>

    <div v-else>
      <div v-if="exames.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum Exame encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="exame in examesFiltrados"
          :key="exame.id"
          class="informativo-card cursor-pointer q-pa-md"
          flat
          @click="verExame(exame.id)"
        >
          <!-- Badge -->
          <q-badge
            :style="{ backgroundColor: 'var(--system-color)' }"
            text-color="white"
            class="q-mb-sm type-badge"
            :label="exame.typeOfFile || 'INFO'"
          />

          <!-- Conteúdo -->
          <div class="text-subtitle1 text-bold">{{ exame.title }}</div>
          <div class="text-body2 text-grey-7 q-mt-xs">{{ exame.description }}</div>

          <!-- Autor/Fonte -->
          <div class="text-caption text-grey q-mt-sm">{{ exame.responsibleDoctor }}</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import HealthStoryServices from 'src/services/HealthStoryService'

export default {
  name: 'ExamesPage',
  data() {
    return {
      exames: [],
      loading: true,
      currentTab: 'all',
      userEmail: localStorage.getItem('email') || '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
      searchQuery: '',
    }
  },
  setup() {
    const router = useRouter()

    function novoExame() {
      router.push('/novoExame')
    }

    return { novoExame }
  },
  async mounted() {
    this.carregarTodas()
  },
  methods: {
    verExame(id) {
      this.$router.push(`/exame/${id}`)
    },
    async carregarTodas() {
      this.currentTab = 'all'
      this.loading = true
      try {
        const response = await HealthStoryServices.GetExamsByUser(this.userEmail)
        this.exames = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar exames.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
  },
  computed: {
    examesFiltrados() {
      if (!this.searchQuery) return this.exames
      return this.exames.filter((info) =>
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
