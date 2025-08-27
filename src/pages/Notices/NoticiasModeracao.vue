<template>
  <q-page class="q-pa-md">
    <!-- Título -->
    <div class="text-h6 text-primary text-bold q-mb-md">NOTÍCIAS - MODERAÇÃO</div>

    <!-- Lista -->
    <q-list bordered separator>
      <q-item v-for="noticia in noticias" :key="noticia.id">
        <!-- Imagem -->
        <q-item-section avatar>
          <q-avatar square size="80px" color="grey-3">
            <img v-if="noticia.imagemUrl" :src="noticia.imagemUrl" alt="Imagem da notícia" />
            <q-icon v-else name="article" color="grey-7" size="40px" />
          </q-avatar>
        </q-item-section>

        <!-- Conteúdo -->
        <q-item-section>
          <q-item-label class="text-subtitle1 text-bold">{{ noticia.titulo }}</q-item-label>
          <q-item-label>{{ noticia.descricao }}</q-item-label>
          <q-item-label caption class="text-grey">
            {{ formatarData(noticia.data) }} - {{ noticia.autor }}
          </q-item-label>
        </q-item-section>

        <!-- Ações -->
        <q-item-section side>
          <q-btn dense flat icon="check" color="positive" @click="aprovarNoticia(noticia.id)" />
          <q-btn
            dense
            flat
            icon="close"
            color="negative"
            @click="abrirDialogoRejeicao(noticia.id)"
          />
        </q-item-section>
      </q-item>
    </q-list>

    <!-- Dialog para motivo da rejeição -->
    <q-dialog v-model="dialogRejeicao.visivel">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6 text-negative">Rejeitar Notícia</div>
          <div class="text-subtitle2">Informe o motivo da rejeição:</div>
        </q-card-section>

        <q-card-section>
          <q-input
            v-model="dialogRejeicao.motivo"
            type="textarea"
            outlined
            label="Motivo da rejeição"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn flat label="Confirmar" color="negative" @click="confirmarRejeicao" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import BeEspectroService from 'src/services/BeEspectroService'

const $q = useQuasar()
const noticias = ref([])
const userEmail = localStorage.getItem('email') || ''

// Estado do diálogo
const dialogRejeicao = ref({
  visivel: false,
  id: null,
  motivo: '',
})

// Carregar notícias pendentes
onMounted(async () => {
  try {
    const res = await BeEspectroService.GetPendentNotices()
    noticias.value = res.data
  } catch (err) {
    console.error('Erro ao carregar notícias pendentes:', err)
    $q.notify({ type: 'negative', message: 'Erro ao carregar notícias pendentes' })
  }
})

// Aprovar notícia
const aprovarNoticia = async (id) => {
  try {
    await BeEspectroService.ApproveNotice(id, userEmail)
    $q.notify({ type: 'positive', message: 'Notícia aprovada!' })
    noticias.value = noticias.value.filter((n) => n.id !== id)
  } catch (err) {
    console.error('Erro ao aprovar notícia:', err)
    $q.notify({ type: 'negative', message: 'Erro ao aprovar notícia' })
  }
}

// Abrir dialogo para rejeição
const abrirDialogoRejeicao = (id) => {
  dialogRejeicao.value.visivel = true
  dialogRejeicao.value.id = id
  dialogRejeicao.value.motivo = ''
}

// Confirmar rejeição
const confirmarRejeicao = async () => {
  try {
    await BeEspectroService.RejectNotice(
      dialogRejeicao.value.id,
      dialogRejeicao.value.motivo || 'Sem motivo informado',
    )

    $q.notify({ type: 'warning', message: 'Notícia rejeitada!' })
    noticias.value = noticias.value.filter((n) => n.id !== dialogRejeicao.value.id)
    dialogRejeicao.value.visivel = false
  } catch (err) {
    console.error('Erro ao rejeitar notícia:', err)
    $q.notify({ type: 'negative', message: 'Erro ao rejeitar notícia' })
  }
}

// Formatar data
const formatarData = (data) => {
  return new Date(data).toLocaleDateString('pt-BR')
}
</script>
