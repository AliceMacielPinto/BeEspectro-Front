<template>
  <q-page class="pesquisas-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">INFORMATIVOS</div>
      </div>
      <q-btn color="primary" label="Novo Informativo" @click="novoInformativo" />
    </div>

    <!-- Filtro de pesquisa -->
    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :flat="currentTab !== 'all'"
        color="primary"
        label="Todas os informativos"
        @click="carregarTodas"
      />
      <q-btn
        :flat="currentTab !== 'mine'"
        color="primary"
        label="Meus informativos"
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
      <div v-if="informativos.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum informativo encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="informativo in informativos"
          :key="informativo.id"
          class="q-pa-md bg-grey-3 cursor-pointer"
          flat
          bordered
          @click="verInformativo(informativo.id)"
        >
          <!-- Badge -->
          <div>
            <q-badge
              color="primary"
              text-color="white"
              class="q-mb-sm"
              :label="informativo.typeOfFile || 'INFO'"
            />
          </div>

          <!-- Conteúdo -->
          <div class="text-subtitle1 text-bold">{{ informativo.title }}</div>
          <div class="text-body2 text-grey-8 q-mt-xs">{{ informativo.subTitle }}</div>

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
      currentTab: 'all', // 'all' ou 'mine'
      userEmail: localStorage.getItem('email') || '',
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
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
        console.log('INFORMATIVO: ', response.data)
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
}
</script>

<style scoped>
.pesquisas-page {
  min-height: 100vh;
}
</style>
