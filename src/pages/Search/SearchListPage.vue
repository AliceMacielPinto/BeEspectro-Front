<template>
  <q-page class="pesquisas-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">PESQUISAS</div>
      </div>
      <q-btn color="primary" label="Nova Pesquisa" @click="novaPesquisa" />
    </div>

    <!-- Filtro de pesquisa -->
    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        color="primary"
        label="Todas as pesquisas"
        @click="carregarTodas"
      />
      <q-btn
        :flat="currentTab !== 'mine'"
        color="primary"
        label="Minhas pesquisas"
        @click="carregarMinhas"
      />
      <q-btn
        v-if="userType === 5"
        :flat="currentTab !== 'pending'"
        color="primary"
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
          v-for="pesquisa in pesquisas"
          :key="pesquisa.id"
          class="q-pa-md bg-grey-3 cursor-pointer"
          flat
          bordered
          @click="verPesquisa(pesquisa.id)"
        >
          <!-- Badge -->
          <div>
            <q-badge
              color="primary"
              text-color="white"
              class="q-mb-sm"
              :label="pesquisa.typeOfFile || 'INFO'"
            />
          </div>

          <!-- Conteúdo -->
          <div class="text-subtitle1 text-bold">{{ pesquisa.title }}</div>
          <div class="text-body2 text-grey-8 q-mt-xs">{{ pesquisa.subTitle }}</div>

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
      currentTab: 'all', // 'all' ou 'mine'
      userEmail: localStorage.getItem('email') || '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
    }
  },
  setup() {
    const router = useRouter()

    function novaPesquisa() {
      router.push('/novaPesquisa')
    }

    /*function verPesquisa(id) {
      router.push(`/pesquisa/${id}`)
    }*/

    /*function verPesquisa(id) {
      if (currentTab.value === 'mine' || currentTab.value === 'pending') {
        router.push(`/atualizarPesquisa/${id}`)
      } else {
        router.push(`/pesquisa/${id}`)
      }
    }*/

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
        console.log('PESQUISA: ', response.data)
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
}
</script>

<style scoped>
.pesquisas-page {
  min-height: 100vh;
}
</style>
