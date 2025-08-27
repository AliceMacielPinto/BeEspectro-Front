<template>
  <q-page class="tratamentos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">TRATAMENTOS</div>
      </div>
      <q-btn color="primary" label="Novo Tratamento" @click="novoTratamento" />
    </div>

    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        color="primary"
        label="Todos os tratamentos"
        @click="carregarTodos"
      />
    </div>

    <!-- Lista de tratamentos -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="tratamentos.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum tratamento encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="tratamento in tratamentos"
          :key="tratamento.id"
          class="row no-wrap items-center q-pa-sm cursor-pointer"
          flat
          bordered
          @click="verTratamento(tratamento.id)"
        >
          <!-- Imagem do tratamento -->
          <q-img
            :src="tratamento.file || 'https://cdn.quasar.dev/img/mountains.jpg'"
            width="60px"
            height="60px"
            class="rounded-borders q-mr-md"
            spinner-color="primary"
          />

          <!-- Conteúdo -->
          <div class="column">
            <div class="text-subtitle2 text-bold">{{ tratamento.title }}</div>
            <div class="text-body2 text-grey-8">{{ tratamento.description }}</div>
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
      loading: false, // false para já mostrar exemplo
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
        console.log('TRATAMENTOS: ', response.data)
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
</style>
