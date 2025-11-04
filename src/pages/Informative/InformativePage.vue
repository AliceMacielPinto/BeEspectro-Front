<template>
  <q-page class="visualizar-pesquisa-page q-pa-md">
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">VISUALIZAR INFORMATIVO</div>
    </div>

    <div v-if="loading" class="text-center q-my-lg">
      <q-spinner :style="{ backgroundColor: 'var(--system-color)' }" size="40px" />
    </div>

    <div v-else-if="info">
      <q-card class="q-pa-md q-mb-md">
        <div class="text-h6 text-bold">{{ info.title }}</div>
        <div class="text-subtitle2 q-mt-sm">{{ info.subTitle }}</div>
        <div class="text-body1 q-mt-md">{{ info.description }}</div>
        <div class="text-caption text-grey q-mt-md">Autor: {{ info.author }}</div>
        <div class="text-caption text-grey">
          Criado por: {{ info.userCreation }} em {{ info.dateCreation }}
        </div>

        <div v-if="info.file" class="q-mt-md">
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)' }"
            label="Abrir Arquivo"
            @click="abrirArquivo(info.file, info.typeOfFile)"
            rounded
          />
        </div>
      </q-card>
    </div>

    <div v-else class="text-center text-grey q-mt-lg">Informativo não encontrada.</div>
  </q-page>
</template>

<script>
import { useRoute } from 'vue-router'
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'VisualizarInformativoPage',
  data() {
    return {
      info: null,
      loading: true,
    }
  },
  setup() {
    const route = useRoute()
    return { route }
  },
  async mounted() {
    try {
      const id = this.route.params.id
      this.loading = true
      const response = await BeEspectroService.GetInformative(id)
      this.info = response.data || null
    } catch (err) {
      console.error(err)
      this.$q.notify({
        type: 'negative',
        message: 'Erro ao carregar informativo.',
      })
    } finally {
      this.loading = false
    }
  },
  methods: {
    abrirArquivo(fileBase64, type) {
      if (!fileBase64) return
      const link = document.createElement('a')
      link.href = fileBase64
      link.download = `arquivo.${type}`
      link.target = '_blank'
      link.click()
    },
  },
}
</script>

<style scoped>
.visualizar-pesquisa-page {
  min-height: 100vh;
}
</style>
