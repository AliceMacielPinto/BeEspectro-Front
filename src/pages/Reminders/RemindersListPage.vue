<template>
  <q-page class="lembretes-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.push('/assistente')" />
        <div class="text-h7 q-ml-sm">LEMBRETES</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)' }"
        label="Novo Lembrete"
        @click="novoLembrete"
      />
    </div>

    <!-- Lista de lembretes -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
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
              {{ formatarData(lembrete.date) }} - {{ lembrete.time }}
            </div>
          </div>
          <div class="row items-center">
            <q-toggle
              v-model="lembrete.active"
              :style="{ backgroundColor: 'var(--system-color)' }"
              @update:model-value="atualizarStatus(lembrete)"
            />
            <q-btn
              flat
              round
              color="negative"
              icon="delete"
              size="sm"
              @click="deletarLembrete(lembrete.id)"
            />
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import ReminderServices from 'src/services/ReminderServices'

export default {
  name: 'LembretesPage',
  data() {
    return {
      loading: false,
      lembretes: [],
      searchQuery: '',
      usuarioEmail: localStorage.getItem('email') || '',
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
  methods: {
    async carregarLembretes() {
      this.loading = true
      try {
        const resp = await ReminderServices.GetRemindersByUser(this.usuarioEmail)
        this.lembretes = resp.data.map((l) => ({
          ...l,
          active: l.active === 1, // transforma 1 em true, 0 em false
        }))
      } catch (err) {
        console.error('Erro ao carregar lembretes:', err)
      } finally {
        this.loading = false
      }
    },
    async atualizarStatus(lembrete) {
      try {
        const payload = {
          ...lembrete,
          active: lembrete.active ? 1 : 0, // true -> 1, false -> 0
        }
        console.log('LEMBRETE: ', payload)
        await ReminderServices.UpdateReminder(lembrete.id, payload)
      } catch (err) {
        console.error('Erro ao atualizar lembrete:', err)
      }
    },
    async deletarLembrete(id) {
      try {
        await ReminderServices.DeleteReminder(id)
        this.lembretes = this.lembretes.filter((l) => l.id !== id)
      } catch (err) {
        console.error('Erro ao deletar lembrete:', err)
      }
    },
    formatarData(data) {
      if (!data) return ''
      return new Date(data).toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    },
  },
  mounted() {
    this.carregarLembretes()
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
