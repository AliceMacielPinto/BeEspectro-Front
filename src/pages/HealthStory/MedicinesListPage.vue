<template>
  <q-page class="medicamentos-page q-pa-md">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">Medicamentos</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Adicionar medicamento"
        @click="adicionarMedicamento(userType)"
      />
    </div>

    <!-- Campo de busca -->
    <div class="row q-mb-md">
      <q-input
        filled
        debounce="300"
        v-model="searchQuery"
        label="Buscar medicamento pelo nome"
        dense
        clearable
        class="col-12"
      />
    </div>

    <!-- Lista de medicamentos -->
    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner color="primary" size="40px" />
    </div>

    <div v-else>
      <div v-if="medicamentosFiltrados.length === 0" class="text-grey text-center q-mt-lg">
        Nenhum medicamento encontrado.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card
          v-for="med in medicamentosFiltrados"
          :key="med.id"
          class="medicamento-card cursor-pointer q-pa-md"
          flat
        >
          <div class="text-subtitle1 text-bold">{{ med.medicineName }}</div>
          <div class="text-body2 text-grey-7 q-mt-xs">{{ med.description }}</div>
          <div class="text-caption text-grey q-mt-sm">Dose inicial: {{ med.dosage }}</div>

          <div class="q-mt-sm text-right">
            <q-btn
              flat
              :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
              label="Adicionar lembrete"
              @click="abrirPopupLembrete(med)"
            />
          </div>
        </q-card>
      </div>
    </div>

    <!-- Dialog do lembrete -->
    <q-dialog v-model="popupLembrete">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">Criar Lembrete</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="salvarLembrete">
            <q-input filled v-model="novoLembrete.Date" label="Data" type="date" dense required />
            <q-input filled v-model="novoLembrete.Time" label="Hora" type="time" dense required />
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="negative" v-close-popup />
          <q-btn
            flat
            label="Salvar"
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="salvarLembrete"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import HealthStoryServices from 'src/services/HealthStoryService'
import ReminderServices from 'src/services/ReminderServices'

export default {
  name: 'MedicamentosPage',
  data() {
    return {
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
      medicamentos: [],
      loading: true,
      searchQuery: '',
      email: localStorage.getItem('email') || '',
      popupLembrete: false,
      novoLembrete: {
        Id: 0,
        Title: '',
        Description: '',
        Date: '',
        Time: '',
        Active: 1,
        UserCreation: '',
        DateCreation: new Date().toLocaleDateString('pt-BR'),
      },
    }
  },
  setup() {
    const router = useRouter()

    function adicionarMedicamento(userType) {
      if (userType === 5) {
        router.push('/prescreverMedicamento')
      } else {
        router.push('/novoMedicamento')
      }
    }

    return { adicionarMedicamento }
  },
  mounted() {
    this.carregarMedicamentos()
  },
  methods: {
    async carregarMedicamentos() {
      this.loading = true
      try {
        const resposta = await HealthStoryServices.GetMedicinesByUser(this.email)
        this.medicamentos = resposta?.data || []
      } catch (error) {
        console.error('Erro ao carregar medicamentos:', error)
        this.$q.notify({ type: 'negative', message: 'Não foi possível carregar os medicamentos.' })
      } finally {
        this.loading = false
      }
    },
    abrirPopupLembrete(med) {
      this.novoLembrete = {
        Id: 0,
        Title: med.medicineName,
        Description: med.description,
        Date: '',
        Time: '',
        Active: 1,
        UserCreation: this.email,
        DateCreation: new Date().toLocaleDateString('pt-BR'),
      }
      this.popupLembrete = true
    },
    async salvarLembrete() {
      if (!this.novoLembrete.Date || !this.novoLembrete.Time) {
        this.$q.notify({ type: 'warning', message: 'Preencha todos os campos antes de salvar.' })
        return
      }

      // Garantir que Active seja número
      this.novoLembrete.Active = Number(this.novoLembrete.Active)

      try {
        await ReminderServices.CreateReminder(this.novoLembrete)
        this.$q.notify({ type: 'positive', message: 'Lembrete criado com sucesso!' })
        this.popupLembrete = false
      } catch (error) {
        console.error('Erro ao criar lembrete:', error)
        this.$q.notify({ type: 'negative', message: 'Não foi possível criar o lembrete.' })
      }
    },
  },
  computed: {
    medicamentosFiltrados() {
      if (!this.searchQuery) {
        return this.medicamentos.filter((med) => med && med.id && med.medicineName)
      }
      return this.medicamentos
        .filter((med) => med && med.id && med.medicineName)
        .filter((m) => m.medicineName.toLowerCase().includes(this.searchQuery.toLowerCase()))
    },
  },
}
</script>

<style>
.medicamento-card {
  border-radius: 12px;
  background-color: #f0f0f0; /* cinza claro */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.medicamento-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}
</style>
