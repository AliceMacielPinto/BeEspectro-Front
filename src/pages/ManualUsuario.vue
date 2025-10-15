<template>
  <q-page padding class="manual-page">
    <div class="text-center q-mb-lg">
      <div class="text-h5 text-primary text-bold">Manual do Usuário</div>
      <div class="text-subtitle2 text-grey-7">Aprenda a usar o ESPECTRO em poucos minutos!</div>
    </div>

    <q-list bordered class="rounded-borders shadow-2 bg-white">
      <q-expansion-item
        v-for="(video, index) in videos"
        :key="index"
        :label="video.title"
        icon="play_circle"
        expand-separator
        header-class="text-primary text-bold"
      >
        <div class="q-pa-md text-center">
          <q-img
            :src="video.thumbnail"
            :ratio="16 / 9"
            class="rounded-borders shadow-2 cursor-pointer"
            @click="openVideo(video.url)"
          />
          <div class="q-mt-sm">
            <q-btn
              color="primary"
              icon="ondemand_video"
              label="Assistir no YouTube"
              outline
              @click="openVideo(video.url)"
            />
          </div>
        </div>
      </q-expansion-item>
    </q-list>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'

// Lista com títulos e links originais (pode ter youtu.be ou youtube.com)
const rawVideos = [
  { title: 'Como criar sua conta no ESPECTRO', url: 'https://youtu.be/IC-VbPXvE-I' },
  { title: 'Recurso: Inteligência Artificial', url: 'https://youtu.be/QDwI0-C6as8' },
  { title: 'Recurso: Blog - Pesquisas', url: 'https://youtu.be/hKMsr-Lfvr8' },
  { title: 'Recurso: Blog - Eventos', url: 'https://youtu.be/8qhJOBF7T9M' },
  { title: 'Recurso: Blog - Notícias', url: 'https://youtu.be/ekPu_jLX5Tg' },
  { title: 'Recurso: Blog - Informativos', url: 'https://youtu.be/Oq-mdn8lyD8' },
  { title: 'Recurso: Blog - Tratamentos', url: 'https://youtu.be/6cZ3JjqgFKU' },
  { title: 'Recurso: Calendário', url: 'https://youtu.be/kgyT0DXXv5Q' },
  { title: 'Recurso: Agendar Consultas', url: 'https://youtu.be/Oq-mdn8lyD8' },
  { title: 'Recurso: Avaliação de Profissionais', url: 'https://youtu.be/Oq-mdn8lyD8' },
  { title: 'Recurso: Meu Perfil', url: 'https://youtu.be/Oq-mdn8lyD8' },
  { title: 'Recurso: Regulação Emocional', url: 'https://youtu.be/Oq-mdn8lyD8' },
]

// Função para extrair o ID do vídeo (funciona com youtu.be e youtube.com)
function getYouTubeId(url) {
  const regex = /(?:v=|\/)([0-9A-Za-z_-]{11})(?:[?&]|$)/
  const match = url.match(regex)
  return match ? match[1] : null
}

// Gera a lista final com thumbnails válidos e URLs seguras
const videos = ref(
  rawVideos.map((v) => {
    const id = getYouTubeId(v.url)
    return {
      title: v.title,
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    }
  }),
)

// Abre o vídeo em uma nova aba
function openVideo(url) {
  window.open(url, '_blank')
}
</script>

<style scoped>
.manual-page {
  background: rgba(255, 255, 255, 0.9);
  min-height: 100vh;
}

.q-expansion-item {
  margin-bottom: 8px;
  border-radius: 12px;
  overflow: hidden;
}

.q-expansion-item__container {
  border-radius: 12px;
}

.q-img {
  transition: transform 0.2s ease;
}

.q-img:hover {
  transform: scale(1.02);
}
</style>
