<template>
  <q-page class="anotacoes-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h6">Anotações</div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Adicionar"
        @click="adicionarAnotacao"
      />
    </div>

    <!-- Lista de anotações -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="anotacoes.length === 0" class="text-grey text-center q-mt-lg">
        Nenhuma anotação encontrada.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="nota in anotacoes"
          :key="nota.id"
          class="anotacao-card q-pa-md"
          flat
          @click="editarAnotacao(nota.id)"
        >
          <div class="text-subtitle1 text-bold">{{ nota.title }}</div>
          <div class="text-body2 text-grey-7 q-mt-xs">
            {{ truncateText(nota.description, 100) }}
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import HealthHistoryServices from 'src/services/HealthStoryService'

export default {
  name: 'AnotacoesPage',
  data() {
    return {
      anotacoes: [],
      loading: false,
      userEmail: localStorage.getItem('email') || '',
    }
  },
  async created() {
    if (!this.userEmail) return

    this.loading = true
    try {
      const response = await HealthHistoryServices.GetNotesByUser(this.userEmail)
      console.log(response)

      // Ajuste para pegar o array dentro de "data"
      this.anotacoes = response.data || []
    } catch (err) {
      console.error(err)
      this.$q.notify({
        type: 'negative',
        message: 'Erro ao carregar anotações.',
      })
    } finally {
      this.loading = false
    }
  },
  methods: {
    adicionarAnotacao() {
      this.$router.push('/anotacoes/criar')
    },
    editarAnotacao(noteId) {
      this.$router.push(`/anotacoes/editar/${noteId}`)
    },
    truncateText(text, length) {
      if (!text) return ''
      return text.length > length ? text.substring(0, length) + '...' : text
    },
  },
}
</script>

<style scoped>
.anotacoes-page {
  min-height: 100vh;
}

.anotacao-card {
  border-radius: 12px;
  background-color: #f0f0f0;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.anotacao-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}
</style>
