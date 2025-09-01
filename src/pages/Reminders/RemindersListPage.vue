<template>
  <q-page class="lembretes-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">LEMBRETES</div>
      </div>
      <q-btn color="primary" label="Novo Lembrete" @click="novoLembrete" />
    </div>

    <!-- Lista de lembretes -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="lembretes.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum lembrete encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="lembrete in lembretesFiltrados"
          :key="lembrete.id"
          class="lembrete-card row items-center justify-between q-pa-md"
          flat
          bordered
        >
          <div class="column">
            <div class="text-h6 text-primary">{{ lembrete.title }}</div>
            <div class="text-subtitle2 text-grey-7">{{ lembrete.description }}</div>
            <div class="text-caption text-grey q-mt-xs">
              {{ lembrete.day }} - {{ lembrete.time }}
            </div>
          </div>
          <q-toggle v-model="lembrete.active" color="primary" />
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'

export default {
  name: 'LembretesPage',
  data() {
    return {
      loading: false,
      lembretes: [
        {
          id: 1,
          title: 'Medicação',
          description: 'Ansiedade',
          day: 'Segunda-feira',
          time: '9:00',
          active: false,
        },
        {
          id: 2,
          title: 'Aula de Inglês',
          description: '',
          day: 'Segunda-feira / Quinta-feira',
          time: '15:00',
          active: true,
        },
        {
          id: 3,
          title: 'Caminhada',
          description: 'Parque dos Macaquinhos',
          day: 'Sábado',
          time: '8:00',
          active: false,
        },
      ],
      searchQuery: '',
    }
  },
  setup() {
    const router = useRouter()

    function novoLembrete() {
      router.push('/novoLembrete')
    }

    return { novoLembrete }
  },
  computed: {
    lembretesFiltrados() {
      if (!this.searchQuery) return this.lembretes
      return this.lembretes.filter((l) =>
        l.title?.toLowerCase().includes(this.searchQuery.toLowerCase()),
      )
    },
  },
}
</script>

<style scoped>
.lembretes-page {
  min-height: 100vh;
}

.lembrete-card {
  border-radius: 12px;
  background-color: #d1e2f2;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.lembrete-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}
</style>
