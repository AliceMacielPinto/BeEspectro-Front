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
    </div>
  </q-page>
</template>

<script>
export default {
  data() {
    return {
      items: [
        { icon: 'edit', label: 'BLOG', route: '/blog' },
        { icon: 'smart_toy', label: 'ASSISTENTE VIRTUAL' },
        { icon: 'event', label: 'CALENDÁRIO' },
        { icon: 'medical_services', label: 'CONSULTAS' },
        { icon: 'history', label: 'HISTÓRICO DE SAÚDE' },
        { icon: 'medical_information', label: 'PROFISSIONAIS' },
        { icon: 'volunteer_activism', label: 'ACOLHIMENTO' },
        { icon: 'diversity_1', label: 'FÓRUM' },
        { icon: 'emoji_objects', label: 'ATIVIDADES' },
        { icon: 'menu_book', label: 'EDUCAÇÃO' },
        { icon: 'event_available', label: 'DIÁRIO' },
        { icon: 'assignment', label: 'PRÉ-DIAGNÓSTICO' },
        { icon: 'theater_comedy', label: 'ESTRATÉGIAS EMOCIONAIS' },
        { icon: 'location_on', label: 'MAPA DE LOCAIS ACESSÍVEIS' },
      ],
    }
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
