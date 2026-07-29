<template>
  <q-layout view="lHh Lpr lFf">
    <q-header
      v-if="showHeader"
      class="text-white"
      :style="{ backgroundColor: 'var(--system-color)' }"
    >
      <q-toolbar>
        <!-- Botão menu à esquerda -->
        <q-btn flat dense round icon="menu" @click="toggleLeftDrawer" />

        <!-- Logo e título central -->
        <q-toolbar-title class="flex flex-center">
          <img src="~assets/logo2.png" alt="Logo" style="height: 32px; margin-right: 8px" />
          <!-- <span class="text-bold">ESPECTRO</span>-->
        </q-toolbar-title>

        <!-- Sininho -->
        <ForumBell class="q-mr-xs" />

        <!-- Ícone perfil à direita -->
        <!-- <q-btn flat dense round icon="account_circle" @click="$router.push('/meuPerfil')" />-->
        <q-btn flat dense round @click="$router.push('/meuPerfil')">
          <img :src="photoSrc" class="user-avatar" alt="Foto do usuário" />
        </q-btn>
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
        <q-item clickable v-ripple to="/historicoDeSaude">
          <q-item-section avatar>
            <q-icon name="history" />
          </q-item-section>
          <q-item-section>Histórico de Saúde</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/professionals">
          <q-item-section avatar>
            <q-icon name="medical_information" />
          </q-item-section>
          <q-item-section>Profissionais</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/welcome">
          <q-item-section avatar>
            <q-icon name="volunteer_activism" />
          </q-item-section>
          <q-item-section>Acolhimento</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/forum">
          <q-item-section avatar>
            <q-icon name="diversity_1" />
          </q-item-section>
          <q-item-section>Fórum</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/activities">
          <q-item-section avatar>
            <q-icon name="emoji_objects" />
          </q-item-section>
          <q-item-section>Atividades</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/education/menu">
          <q-item-section avatar>
            <q-icon name="menu_book" />
          </q-item-section>
          <q-item-section>Educação</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/diario">
          <q-item-section avatar>
            <q-icon name="event_available" />
          </q-item-section>
          <q-item-section>Diário</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/pre-diagnostico">
          <q-item-section avatar>
            <q-icon name="assignment" />
          </q-item-section>
          <q-item-section>Pré-diagnóstico</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/estrategiasEmocionais">
          <q-item-section avatar>
            <q-icon name="theater_comedy" />
          </q-item-section>
          <q-item-section>Estratégias Emocionais</q-item-section>
        </q-item>
        <q-item clickable v-ripple to="/mapa">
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

    <!-- Botão acessibilidade (fica em todas as páginas) -->
    <LeitorTela />

    <!-- SOS: fica global e fora do fluxo da página -->
    <div v-if="showSos" class="sos-layer">
      <SosButton />
    </div>

    <!-- VLibras (visível em todas as páginas) -->
    <div vw class="enabled">
      <div vw-access-button class="active"></div>
      <div vw-plugin-wrapper>
        <div class="vw-plugin-top-wrapper"></div>
      </div>
    </div>
  </q-layout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

/* Serviços */
import BeEspectroService from 'src/services/BeEspectroService'

/* Componentes */
import SosButton from 'src/components/SosButton.vue'
import LeitorTela from 'src/components/LeitorTela.vue'

import ForumBell from 'src/components/ForumBell.vue'

/* Drawer */
const leftDrawerOpen = ref(false)

/* Router */
const route = useRoute()

/* Usuário no header */
const user = ref({
  name: '',
  email: '',
  photo: null,
})

/* Avatar padrão */
const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'

/* Mostra header? */
const showHeader = computed(() => {
  return !['/login', '/cadastro', '/forgotPassword'].includes(route.path)
})

/* Mostra botão SOS? */
const showSos = computed(() => {
  const hidden = ['/login', '/cadastro', '/forgotPassword']
  return !hidden.includes(route.path)
})

/* Troca drawer */
function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

/* Foto de perfil */
const photoSrc = computed(() => {
  return user.value.photo ? `data:image/png;base64,${user.value.photo}` : defaultAvatar
})

/* Buscar usuário */
const loadUser = async () => {
  try {
    const userEmail = localStorage.getItem('userEmail')
    if (!userEmail) return

    const response = await BeEspectroService.getUser(userEmail)

    if (response?.data) {
      const { name, lastName, email, photo } = response.data
      user.value.name = `${name} ${lastName}`
      user.value.email = email
      user.value.photo = photo || null
    }
  } catch (err) {
    console.error('Erro ao carregar usuário:', err)
  }
}

/* Quando montar */
onMounted(() => {
  loadUser()

  // Evita adicionar o script VLibras mais de uma vez
  if (!document.getElementById('vlibras-script')) {
    const script = document.createElement('script')
    script.id = 'vlibras-script'
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js'
    script.onload = () => {
      new window.VLibras.Widget('https://vlibras.gov.br/app')
    }
    document.body.appendChild(script)
  }
})
</script>

<style scooped>
.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
}
/* Camada para o botão SOS, com z-index maior que
conteúdos gerais,
   mas menor que overlays do Quasar (dialogs, menus, etc.)
*/
/* substitua a antiga .sos-layer */
.sos-layer {
  position: fixed;
  inset: 0; /* top:0; right:0; bottom:0; left:0 */
  z-index: 1500;
  pointer-events: none;
}

/* o filho continua clicável */
.sos-layer > * {
  pointer-events: auto;
}

/* Se o botão do VLibras estiver sobrepondo, use uma
dessas opções:
   1) Suba um pouco o SOS (descomente a linha abaixo)
   bottom: 96px;
   2) Ou desloque à esquerda:
   right: 96px;
*/
</style>
