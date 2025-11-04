<template>
  <q-page class="blog-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">Voltar</div>
    </div>

    <!-- Grid de categorias -->
    <div class="q-px-md">
      <div class="row q-col-gutter-md">
        <!-- Pesquisas -->
        <div class="col-12">
          <q-card
            class="blog-card text-white"
            clickable
            flat
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="goTo('/emocoes')"
          >
            <div class="text-h6 text-center">REGULAÇÃO EMOCIONAL</div>
          </q-card>
        </div>

        <!-- Pesquisas -->
        <div class="col-12">
          <q-card
            class="blog-card text-white"
            clickable
            flat
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="goTo('/emotion-stories')"
          >
            <div class="text-h6 text-center">HISTÓRIAS DE EMOÇÕES</div>
          </q-card>
        </div>

        <!-- Comunicação alternativa -->
        <div class="col-12">
          <q-card
            class="blog-card text-white"
            clickable
            flat
            :style="{ backgroundColor: 'var(--system-color)' }"
            @click="goTo('/communication')"
          >
            <div class="text-h6 text-center">COMUNICAÇÃO ALTERNATIVA</div>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'

export default {
  name: 'BlogPage',
  setup() {
    const router = useRouter()

    function goTo(path) {
      router.push(path)
    }

    return { goTo }
  },
}
</script>

<style scoped>
.blog-card {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 120px;
  border-radius: 12px;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  text-decoration: none;
}

.blog-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}
</style>
