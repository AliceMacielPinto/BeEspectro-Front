<template>
  <q-layout view="lHh Lpr lFf">
    <q-header v-if="showHeader" class="bg-primary text-white">
      <q-toolbar>
        <!-- Botão menu à esquerda -->
        <q-btn flat dense round icon="menu" @click="toggleLeftDrawer" />

        <!-- Logo e título central -->
        <q-toolbar-title class="flex flex-center">
          <img src="~assets/logo2.png" alt="Logo" style="height: 32px; margin-right: 8px" />
          <!-- <span class="text-bold">ESPECTRO</span>-->
        </q-toolbar-title>

        <!-- Ícone perfil à direita -->
        <q-btn flat dense round icon="account_circle" @click="$router.push('/meuPerfil')" />
      </q-toolbar>
    </q-header>

    <!-- Menu lateral -->
    <q-drawer v-model="leftDrawerOpen" side="left" bordered>
      <q-list>
        <q-item clickable v-ripple to="/home">
          <q-item-section avatar>
            <q-icon name="home" />
          </q-item-section>
          <q-item-section>Início</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/blog">
          <q-item-section avatar>
            <q-icon name="edit" />
          </q-item-section>
          <q-item-section>Blog</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/assistente">
          <q-item-section avatar>
            <q-icon name="smart_toy" />
          </q-item-section>
          <q-item-section>Assistente Virtual</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/calendario">
          <q-item-section avatar>
            <q-icon name="event" />
          </q-item-section>
          <q-item-section>Calendário</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/agendarConsulta">
          <q-item-section avatar>
            <q-icon name="medical_services" />
          </q-item-section>
          <q-item-section>Consultas</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="history" />
          </q-item-section>
          <q-item-section>Histórico de Saúde</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="medical_information" />
          </q-item-section>
          <q-item-section>Profissionais</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="volunteer_activism" />
          </q-item-section>
          <q-item-section>Acolhimento</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="diversity_1" />
          </q-item-section>
          <q-item-section>Fórum</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="emoji_objects" />
          </q-item-section>
          <q-item-section>Atividades</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="menu_book" />
          </q-item-section>
          <q-item-section>Educação</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="event_available" />
          </q-item-section>
          <q-item-section>Diário</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="assignment" />
          </q-item-section>
          <q-item-section>Pré-diagnóstico</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="theater_comedy" />
          </q-item-section>
          <q-item-section>Estratégias Emocionais</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="location_on" />
          </q-item-section>
          <q-item-section>Mapa de Locais Acessíveis</q-item-section>
        </q-item>
        <!-- Adicionar mais itens aqui -->
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script>
export default {
  name: 'MainLayout',
  data() {
    return {
      leftDrawerOpen: false,
    }
  },
  computed: {
    showHeader() {
      return !['/login', '/cadastro', '/forgotPassword'].includes(this.$route.path)
    },
  },
  methods: {
    toggleLeftDrawer() {
      this.leftDrawerOpen = !this.leftDrawerOpen
    },
  },
}
</script>

<style>
.bg-primary {
  background-color: #4095c6 !important;
}
</style>
