<template>
  <q-page class="home-page flex flex-center">
    <!-- Camada de fundo -->
    <div class="bg-overlay"></div>

    <div class="row justify-start q-col-gutter-md" style="max-width: 900px; padding: 40px 16px">
      <!-- Cards dinâmicos -->
      <div class="col-6 col-sm-4 col-md-3 flex" v-for="item in visibleItems" :key="item.label">
        <router-link
          v-if="item.route"
          :to="item.route"
          style="text-decoration: none"
          class="full-width"
        >
          <q-card
            class="text-white cursor-pointer text-center q-pa-lg fit flex flex-center column"
            flat
            bordered
            v-ripple
            :style="{ backgroundColor: 'var(--system-color)' }"
          >
            <q-icon :name="item.icon" size="48px" />
            <div class="text-subtitle1 q-mt-sm">{{ item.label }}</div>

            <!-- Badge de pendentes (somente Moderação) -->
            <q-badge
              v-if="item.label === 'MODERAÇÃO' && pendentes > 0"
              color="negative"
              floating
              transparent
              class="q-mt-sm"
            >
              {{ pendentes }}
            </q-badge>
          </q-card>
        </router-link>

        <!-- Quando não tiver rota definida -->
        <q-card
          v-else
          class="text-white text-center q-pa-lg fit flex flex-center column opacity-70"
          flat
          bordered
          :style="{ backgroundColor: 'var(--system-color)' }"
        >
          <q-icon :name="item.icon" size="48px" />
          <div class="text-subtitle1 q-mt-sm">{{ item.label }}</div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'
import ModerationService from 'src/services/ModerationService'

export default {
  data() {
    return {
      modulesEnabled: [],

      items: [
        { icon: 'edit', label: 'BLOG', route: '/blog', module: 'BLOG' },
        {
          icon: 'smart_toy',
          label: 'ASSISTENTE VIRTUAL',
          route: '/assistente',
          module: 'ASSISTENTE',
        },
        { icon: 'event', label: 'CALENDÁRIO', route: '/calendario', module: 'CALENDARIO' },
        {
          icon: 'medical_services',
          label: 'CONSULTAS',
          route: '/agendarConsulta',
          module: 'CONSULTAS',
        },
        {
          icon: 'history',
          label: 'HISTÓRICO DE SAÚDE',
          route: '/historicoDeSaude',
          module: 'HISTORICO_SAUDE',
        },
        {
          icon: 'medical_information',
          label: 'PROFISSIONAIS',
          route: '/professionals',
          module: 'PROFISSIONAIS',
        },
        {
          icon: 'volunteer_activism',
          label: 'ACOLHIMENTO',
          route: '/welcome',
          module: 'ACOLHIMENTO',
        },
        { icon: 'diversity_1', label: 'FÓRUM', route: '/forum', module: 'FORUM' },
        { icon: 'emoji_objects', label: 'ATIVIDADES', route: '/activities', module: 'ATIVIDADES' },
        { icon: 'menu_book', label: 'EDUCAÇÃO', route: '/education/menu', module: 'EDUCACAO' },
        { icon: 'event_available', label: 'DIÁRIO', route: '/diario', module: 'DIARIO' },
        {
          icon: 'assignment',
          label: 'PRÉ-DIAGNÓSTICO',
          route: '/pre-diagnostico',
          module: 'PREDIAGNOSTICO',
        },
        {
          icon: 'theater_comedy',
          label: 'ESTRATÉGIAS EMOCIONAIS',
          route: '/estrategiasEmocionais',
          module: 'EMOCOES',
        },
        { icon: 'location_on', label: 'MAPA DE LOCAIS ACESSÍVEIS', route: '/mapa', module: 'MAPA' },
        {
          icon: 'gavel',
          label: 'MODERAÇÃO',
          route: '/moderation',
          module: 'MODERACAO',
          adminOnly: true,
        },
      ],
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
    }
  },
  async mounted() {
    const email = localStorage.getItem('email')
    const res = await BeEspectroService.getUser(email)

    this.modulesEnabled = res.data.modulesEnabled ? res.data.modulesEnabled.split(';') : []
    if (this.isAdmin) {
      try {
        const res = await BeEspectroService.GetPendentNotices()
        this.pendentes = res.data.length
      } catch (err) {
        console.error('Erro ao carregar pendentes', err)
      }
    }
  },
  computed: {
    // Admin real
    isAdmin() {
      return this.userType === 5
    },
    // ---------- APENAS PARA TESTE ----------
    // Whitelist temporária (para permitir acesso sem ser admin)
    // PRODUÇÃO: remover este trecho
    isWhitelisted() {
      const email = (localStorage.getItem('email') || '').toLowerCase()
      return ['joaquina@teste.com'].includes(email)
    },
    // Combinação para ambiente de testes
    isAdminOrWhitelisted() {
      return this.isAdmin || this.isWhitelisted
    },
    //Filtra os cards conforme permissão
    visibleItems() {
      return this.items.filter((item) => {
        // 🔸 1️⃣ Se for um módulo exclusivo de admin → ignora modulesEnabled
        if (item.adminOnly) {
          return this.isAdminOrWhitelisted
        }

        // 🔸 2️⃣ Se não estiver habilitado pelo usuário → não exibe
        if (!this.modulesEnabled.includes(item.module)) {
          return false
        }

        // 🔸 3️⃣ Caso contrário → exibe normalmente
        return true
      })
    },
  },
  methods: {
    goTo(route) {
      if (route) {
        this.$router.push(route)
      }
    },
    async loadPendingCount() {
      try {
        const list = await ModerationService.list.pending({ type: undefined })
        this.pendentes = (list || []).filter(
          (x) => x.status === 'Pendente' || x.status === 'ExclusãoPendente',
        ).length
      } catch (err) {
        console.error('Erro ao carregar pendentes de moderação:', err)
        this.pendentes = 0
      }
    },
  },
}
</script>

<style scoped>
.home-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
}

.bg-overlay {
  position: absolute;
  inset: 0;
  background: url('../assets/bg-home.jpg') no-repeat center center;
  background-size: cover;
  opacity: 0.5; /* transparência */
  filter: blur(6px); /* desfoque */
  z-index: -1;
}

.q-card {
  min-height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
</style>
