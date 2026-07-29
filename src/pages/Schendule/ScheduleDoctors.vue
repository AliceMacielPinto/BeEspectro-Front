<template>
  <q-page class="medicos-page q-pa-md">
    <!-- Botão Voltar -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <span class="text-bold text-h6 q-ml-sm">{{ especialidade }}</span>
    </div>

    <!-- Botões condicionais -->
    <div class="row q-mb-md q-gutter-sm">
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Solicitar cadastro"
        @click="solicitarCadastro"
      /><!--v-if="typeOfUser === 3"-->
      <q-btn
        v-if="typeOfUser === 5"
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        :label="`Cadastros solicitados (${pendentes})`"
        @click="verCadastrosSolicitados"
      />
    </div>

    <!-- Campo de busca -->
    <q-input
      outlined
      rounded
      dense
      v-model="search"
      placeholder="Busque por profissionais"
      class="q-mb-md"
    >
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <div v-if="loading" class="text-center q-mt-xl">
      <q-spinner-dots color="primary" size="50px" />
      <div>Carregando médicos...</div>
    </div>

    <!-- Lista de médicos -->
    <div v-if="filteredMedicos.length > 0">
      <q-card
        v-for="medico in filteredMedicos"
        :key="medico.id"
        class="bg-primary text-white q-mb-md medico-card"
        flat
        bordered
        @click="selecionarMedico(medico)"
      >
        <div class="row items-center q-pa-md">
          <q-icon :name="icon" size="48px" class="q-mr-md" />
          <div class="col">
            <div class="text-subtitle1 text-bold">{{ medico.name }}</div>
            <div class="text-body2">Exerce a profissão há {{ medico.yearsExperience }} anos</div>
            <div class="text-body2">Atua em {{ medico.city }}</div>
            <div class="text-body2">{{ medico.address }}</div>
          </div>
          <div class="column items-center q-ml-md">
            <q-avatar size="64px">
              <img :src="medico.photoUrl" alt="Foto do médico" />
            </q-avatar>
            <div class="text-bold q-mt-sm">CRM: {{ medico.crm }}</div>
          </div>
        </div>
      </q-card>
    </div>

    <div v-else class="text-center text-grey q-mt-xl">Nenhum profissional encontrado</div>

    <!-- Dialog para aprovação/rejeição -->
    <q-dialog v-model="dialog" v-if="selectedMedico">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ selectedMedico?.name }}</div>
          <div class="text-subtitle2 q-mt-sm">Email: {{ selectedMedico?.email }}</div>
          <div>CRM: {{ selectedMedico?.crm }}</div>
          <div>Cidade: {{ selectedMedico?.city }}</div>
          <div>Endereço: {{ selectedMedico?.address }}</div>
          <div>Anos de experiência: {{ selectedMedico?.yearsExperience }}</div>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn color="negative" label="Rejeitar" @click="rejeitarMedico(selectedMedico.id)" />
          <q-btn color="positive" label="Aprovar" @click="aprovarMedico(selectedMedico.id)" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import DoctorService from 'src/services/DoctorService'

export default {
  props: {
    especialidade: { type: String, required: true },
    icon: { type: String, default: 'medical_services' },
  },
  data() {
    return {
      search: '',
      typeOfUser: parseInt(localStorage.getItem('typeOfUser')) || 0,
      medicos: [],
      pendentes: 0,
      dialog: false,
      selectedMedico: null,
      mostrandoPendentes: false,
      loading: false,
    }
  },
  computed: {
    filteredMedicos() {
      if (!this.search) return this.medicos
      const term = this.normalizeText(this.search)
      return this.medicos.filter((m) => this.normalizeText(m.name).includes(term))
    },
  },
  mounted() {
    this.carregarTodosMedicos()
  },
  methods: {
    // Função para normalizar texto (remove acentos e coloca em minúsculas)
    normalizeText(text) {
      return text
        ? text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
        : ''
    },

    async carregarTodosMedicos() {
      this.loading = true
      try {
        const res = await DoctorService.GetAllMedicos()
        this.medicos = res.data.filter(
          (m) => this.normalizeText(m.specialty) === this.normalizeText(this.especialidade),
        )
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar médicos.' })
      } finally {
        this.loading = false
      }
    },

    async carregarCadastrosPendentes() {
      this.loading = true
      try {
        const res = await DoctorService.GetAllUnApprovedMedicos()
        const filtered = res.data.filter(
          (m) => this.normalizeText(m.specialty) === this.normalizeText(this.especialidade),
        )
        this.medicos = filtered
        this.pendentes = filtered.length
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao carregar cadastros pendentes.' })
      } finally {
        this.loading = false
      }
    },

    solicitarCadastro() {
      this.$router.push('/solicitarCadastro')
    },

    verCadastrosSolicitados() {
      this.mostrandoPendentes = true
      this.carregarCadastrosPendentes()
    },

    selecionarMedico(medico) {
      if (this.mostrandoPendentes) {
        this.selectedMedico = medico
        this.dialog = true
      } else {
        this.$router.push(`/agendar/${medico.id}`)
      }
    },

    async aprovarMedico(id) {
      try {
        await DoctorService.AprovarMedico(id)
        this.$q.notify({ type: 'positive', message: 'Médico aprovado!' })
        if (this.mostrandoPendentes) this.carregarCadastrosPendentes()
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao aprovar médico.' })
      } finally {
        this.dialog = false
      }
    },

    async rejeitarMedico(id) {
      try {
        await DoctorService.RejeitarMedico(id)
        this.$q.notify({ type: 'negative', message: 'Médico rejeitado!' })
        if (this.mostrandoPendentes) this.carregarCadastrosPendentes()
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao rejeitar médico.' })
      } finally {
        this.dialog = false
      }
    },
  },
}
</script>

<style scoped>
.medicos-page {
  min-height: 100vh;
  background: #fff;
}
.medico-card {
  border-radius: 12px;
  cursor: pointer;
}
</style>
