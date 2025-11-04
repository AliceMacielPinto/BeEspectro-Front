<template>
  <q-page class="tratamentos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">TRATAMENTOS</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Novo Tratamento"
        @click="novoTratamento"
      />
    </div>

    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Todos os tratamentos"
        @click="carregarTodos"
      />
    </div>

    <!-- Lista de tratamentos -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
    </div>

    <div v-else>
      <div v-if="tratamentos.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum tratamento encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="tratamento in tratamentos"
          :key="tratamento.id"
          class="tratamento-card cursor-pointer"
          flat
          bordered
          @click="verTratamento(tratamento.id)"
        >
          <!-- Imagem -->
          <q-img
            :src="tratamento.file || 'https://cdn.quasar.dev/img/mountains.jpg'"
            style="width: 100%; height: 180px"
            class="rounded-borders"
            spinner-color="primary"
          />

          <!-- Conteúdo -->
          <div class="q-pa-sm">
            <div class="text-h6 text-primary q-mb-xs">{{ tratamento.title }}</div>
            <div class="text-subtitle2 text-grey-7 q-mb-xs">{{ tratamento.description }}</div>
            <div class="text-caption text-grey">{{ tratamento.startDate }}</div>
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
  name: 'TratamentosPage',
  data() {
    return {
      loading: false,
      tratamentos: [],
      userEmail: localStorage.getItem('email') || '',
    }
  },
  setup() {
    const router = useRouter()

    function novoTratamento() {
      router.push('/novoTratamento')
    }

    return { novoTratamento }
  },
  async mounted() {
    this.carregarTodos()
  },
  methods: {
    verTratamento(id) {
      if (this.currentTab === 'mine' || this.currentTab === 'pending') {
        this.$router.push(`/editarTratamento/${id}`)
      } else {
        this.$router.push(`/tratamento/${id}`)
      }
    },
    async carregarTodos() {
      this.currentTab = 'all'
      this.loading = true
      try {
        const response = await BeEspectroService.GetAllTreatments()
        this.tratamentos = response.data || []
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar tratamentos.' })
        console.error(err)
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style scoped>
.tratamentos-page {
  min-height: 100vh;
}

.tratamento-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.tratamento-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.rounded-borders {
  border-radius: 12px;
  object-fit: cover;
}
</style>
