<template>
  <q-page class="home-page flex flex-center">
    <!-- Camada de fundo -->
    <div class="bg-overlay"></div>

    <div class="row justify-start q-col-gutter-md" style="max-width: 900px; padding: 40px 16px">
      <div class="col-6 col-sm-4 col-md-3 flex" v-for="item in items" :key="item.label">
        <router-link :to="item.route" style="text-decoration: none" class="full-width">
          <q-card
            class="bg-primary text-white cursor-pointer text-center q-pa-lg fit flex flex-center column"
            flat
            bordered
            v-ripple
          >
            <q-icon :name="item.icon" size="48px" />
            <div class="text-subtitle1 q-mt-sm">{{ item.label }}</div>
          </q-card>
        </router-link>
      </div>
      <!-- Botão Moderação (somente admin) -->
      <div v-if="userType === 5" class="col-12 col-sm-4 col-md-3">
        <q-card
          class="home-card bg-primary text-white cursor-pointer text-center"
          flat
          bordered
          @click="goTo('/noticias/moderar')"
        >
          <q-card-section class="flex flex-center column">
            <q-icon name="gavel" size="48px" />
            <div class="text-subtitle1 text-bold q-mt-sm">
              MODERAÇÃO
              <q-badge v-if="pendentes > 0" color="negative" floating transparent class="q-ml-sm">
                {{ pendentes }}
              </q-badge>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  data() {
    return {
      items: [
        { icon: 'edit', label: 'BLOG', route: '/blog' },
        { icon: 'smart_toy', label: 'ASSISTENTE VIRTUAL', route: '/assistente' },
        { icon: 'event', label: 'CALENDÁRIO', route: '/calendario' },
        { icon: 'medical_services', label: 'CONSULTAS', route: '/agendarConsulta' },
        { icon: 'history', label: 'HISTÓRICO DE SAÚDE', route: '/historicoDeSaude' },
        { icon: 'medical_information', label: 'PROFISSIONAIS', route: '/professionals' },
        { icon: 'volunteer_activism', label: 'ACOLHIMENTO', route: '/welcome' },
        { icon: 'diversity_1', label: 'FÓRUM' },
        { icon: 'emoji_objects', label: 'ATIVIDADES', route: '/activities' },
        { icon: 'menu_book', label: 'EDUCAÇÃO', route: '/education/menu' },
        { icon: 'event_available', label: 'DIÁRIO', route: '/diario' },
        { icon: 'assignment', label: 'PRÉ-DIAGNÓSTICO' },
        {
          icon: 'theater_comedy',
          label: 'ESTRATÉGIAS EMOCIONAIS',
          route: '/estrategiasEmocionais',
        },
        { icon: 'location_on', label: 'MAPA DE LOCAIS ACESSÍVEIS', route: '/mapa' },
      ],
      userType: parseInt(localStorage.getItem('typeOfUser')) || 0,
    }
  },
  async mounted() {
    if (this.isAdmin) {
      try {
        const res = await BeEspectroService.GetPendentNotices()
        this.pendentes = res.data.length
      } catch (err) {
        console.error('Erro ao carregar pendentes', err)
      }
    }
  },
  methods: {
    goTo(route) {
      if (route) {
        this.$router.push(route)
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
