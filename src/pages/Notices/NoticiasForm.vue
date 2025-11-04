<template>
  <q-page class="q-pa-md">
    <div class="text-h6 text-primary q-mb-md">
      {{ isEdit ? 'Editar Notícia' : 'Nova Notícia' }}
    </div>

    <q-form @submit="salvarNoticia" class="q-gutter-md">
      <q-input
        v-model="noticia.titulo"
        label="Título"
        outlined
        :rules="[(val) => val?.length >= 5 || 'Mínimo 5 caracteres']"
      />

      <q-input
        v-model="noticia.descricao"
        label="Descrição"
        type="textarea"
        outlined
        :rules="[(val) => val?.length >= 20 || 'Mínimo 20 caracteres']"
      />

      <q-input v-model="noticia.autor" label="Autor" outlined disable />
      <q-input v-model="noticia.data" label="Data" type="date" outlined />

      <q-input v-model="noticia.link" label="Link" outlined />

      <!-- Novo campo de imagem -->
      <q-input v-model="noticia.imagemUrl" label="URL da Imagem" outlined />

      <div class="row q-gutter-sm">
        <q-btn
          label="Salvar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          rounded
          unelevated
          class="text-bold"
          type="submit"
        />
        <q-btn flat label="Cancelar" color="grey" rounded @click="$router.back()" />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import BeEspectroService from 'src/services/BeEspectroService'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const userEmail = localStorage.getItem('email') || ''

const noticia = ref({
  id: 0,
  titulo: '',
  descricao: '',
  autor: userEmail,
  data: '',
  link: '',
  imagemUrl: '',
  status: 'Pendente',
})
const isEdit = ref(false)

onMounted(async () => {
  if (route.params.id) {
    isEdit.value = true
    try {
      const res = await BeEspectroService.GetNotice(route.params.id)
      noticia.value = res.data
    } catch (err) {
      $q.notify({
        type: 'negative',
        message: 'Erro ao carregar notícia',
        position: 'top',
      })
      console.error(err)
    }
  }
})

const salvarNoticia = async () => {
  try {
    if (isEdit.value) {
      await BeEspectroService.UpdateNotice(noticia.value.id, noticia.value)
      $q.notify({ type: 'positive', message: 'Notícia atualizada!', position: 'top' })
    } else {
      await BeEspectroService.CreateNotice(noticia.value)
      $q.notify({ type: 'positive', message: 'Notícia cadastrada!', position: 'top' })
    }
    router.push('/noticias')
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: 'Erro ao salvar notícia',
      position: 'top',
    })
    console.error(err)
  }
}
</script>
