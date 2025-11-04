<template>
  <q-page padding>
    <!-- Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      @click="router.push('/home')"
    />

    <!-- Título -->
    <h5 class="text-bold q-mb-lg">Educação</h5>

    <!-- Grid de opções -->
    <div class="menu-grid">
      <!-- Cursos -->
      <q-card
        class="menu-card text-white"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="router.push('/education/courses')"
      >
        <q-card-section class="text-center">
          <q-icon name="school" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">Cursos</div>
          <div class="text-caption">Trilhas e módulos formativos</div>
        </q-card-section>
      </q-card>

      <!-- Eventos -->
      <q-card
        class="menu-card text-white"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="router.push('/education/events')"
      >
        <q-card-section class="text-center">
          <q-icon name="event" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">Eventos</div>
          <div class="text-caption">Congressos, encontros e workshops</div>
        </q-card-section>
      </q-card>

      <!-- Certificados -->
      <q-card
        class="menu-card text-white"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="router.push('/education/certificates')"
      >
        <q-card-section class="text-center">
          <q-icon name="emoji_events" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">Certificados</div>
          <div class="text-caption">Documentos emitidos após conclusão</div>
        </q-card-section>
      </q-card>

      <!-- Biblioteca -->
      <q-card
        class="menu-card text-white"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="router.push('/education/library')"
      >
        <q-card-section class="text-center">
          <q-icon name="menu_book" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">Biblioteca</div>
          <div class="text-caption">Artigos e materiais de apoio</div>
        </q-card-section>
      </q-card>

      <!-- Cadastro -->
      <q-card
        class="menu-card text-white"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="router.push('/education/register')"
      >
        <q-card-section class="text-center">
          <q-icon name="add_circle" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">Cadastro</div>
          <div class="text-caption">Incluir, editar e excluir conteúdos</div>
        </q-card-section>
      </q-card>

      <!-- Moderação (somente admin) -->
      <q-card
        v-if="isAdmin"
        class="menu-card text-white"
        clickable
        :style="{ backgroundColor: 'var(--system-color)' }"
        @click="router.push('/education/moderation')"
      >
        <q-card-section class="text-center">
          <q-icon name="admin_panel_settings" size="56px" color="white" class="q-mb-sm" />
          <div class="text-h6">Moderação</div>
          <div class="text-caption">Aprovar ou rejeitar conteúdos</div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'

const router = useRouter()

// Somente admin visualiza o botão de moderação
const userEmail = localStorage.getItem('email') || 'teste@teste.com'
const isAdmin = ref(userEmail === 'joaquina@teste.com')
</script>

<style scoped>
.menu-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
}
.menu-card {
  height: 180px;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.menu-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
}
@media (max-width: 600px) {
  .menu-grid {
    grid-template-columns: 1fr;
  }
}
</style>
