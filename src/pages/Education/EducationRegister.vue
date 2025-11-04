<template>
  <q-page padding>
    <!--
�
�
 Botão Voltar -->
    <q-btn
      flat
      dense
      color="black"
      icon="arrow_back"
      label="Voltar"
      no-caps
      @click="router.push('/education/menu')"
    />

    <!--
�
�
 Título -->
    <h5 class="text-bold">Conteúdo</h5>

    <!--
�
�
 Busca -->
    <div class="row q-mt-md q-gutter-sm items-center">
      <div class="col">
        <q-input
          v-model="searchQuery"
          outlined
          dense
          debounce="300"
          placeholder="Buscar conteúdo existente para editar..."
          @keyup.enter="searchContent"
        >
          <template v-slot:append>
            <q-icon name="search" @click="searchContent" class="cursor-pointer" />
          </template>
        </q-input>
      </div>
      <div class="col-auto">
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)' }"
          flat
          dense
          no-caps
          label="Buscar"
          @click="searchContent"
        />
      </div>
    </div>

    <!--
�
�
 Resultados da busca -->
    <div v-if="searchResults.length > 0" class="q-mt-sm">
      <q-list bordered separator>
        <q-item
          v-for="item in searchResults"
          :key="item.id"
          clickable
          v-ripple
          @click="loadForEdit(item)"
        >
          <q-item-section>
            <q-item-label class="text-primary text-bold">{{ item.title }}</q-item-label>
            <q-item-label caption> {{ item.contentType }} • {{ item.author }} </q-item-label>
          </q-item-section>
          <q-item-section side>
            <q-icon name="edit" color="primary" />
          </q-item-section>
        </q-item>
      </q-list>
    </div>

    <!--
�
�
 Formulário -->
    <div class="q-mt-xl"></div>

    <q-form @submit="saveContent" class="q-gutter-md">
      <!-- Tipo de Conteúdo -->
      <q-select
        v-model="form.contentType"
        label="Tipo de Conteúdo"
        :options="['Artigo', 'Vídeo', 'Curso', 'Evento']"
        outlined
        dense
        required
      />

      <!-- Tipo de Arquivo -->
      <q-select
        v-model="form.fileType"
        label="Tipo de Arquivo"
        :options="['Texto', 'Link', 'Vídeo', 'Imagem', 'Arquivo']"
        outlined
        dense
        required
      />

      <!-- Campos comuns -->
      <q-input v-model="form.title" label="Título" outlined dense required />
      <q-input v-model="form.description" label="Descrição" type="textarea" outlined dense />
      <q-input v-model="form.author" label="Autor" outlined dense />
      <q-input v-model="form.tags" label="Tags (separadas por vírgula)" outlined dense />

      <!-- Dependendo do tipo de arquivo -->
      <q-input
        v-if="form.fileType === 'Texto'"
        v-model="form.textContent"
        label="Conteúdo em texto"
        type="textarea"
        outlined
        dense
      />

      <q-input
        v-if="form.fileType === 'Link' || form.fileType === 'Vídeo'"
        v-model="form.url"
        :label="form.fileType === 'Vídeo' ? 'URL do Vídeo' : 'URL'"
        outlined
        dense
      />

      <q-file
        v-if="form.fileType === 'Imagem'"
        v-model="form.imageFile"
        label="Upload de Imagem"
        accept="image/*"
        outlined
        dense
      />

      <q-file
        v-if="form.fileType === 'Arquivo'"
        v-model="form.filePath"
        label="Upload de Arquivo"
        outlined
        dense
      />

      <!-- Tipo: Curso -->
      <div v-if="form.contentType === 'Curso'">
        <q-input v-model="form.courseName" label="Nome do Curso" outlined dense />
        <q-input
          v-model.number="form.moduleOrder"
          type="number"
          label="Ordem do Módulo"
          outlined
          dense
        />
      </div>

      <!-- Tipo: Evento -->
      <div v-if="form.contentType === 'Evento'">
        <q-input v-model="form.eventLocation" label="Local do Evento" outlined dense />
        <div class="row q-col-gutter-md">
          <div class="col-6">
            <q-input v-model="form.eventDate" type="date" label="Data do Evento" outlined dense />
          </div>
          <div class="col-6">
            <q-input
              v-model="form.eventTime"
              type="time"
              label="Horário do Evento"
              outlined
              dense
            />
          </div>
        </div>
      </div>

      <!-- Botões -->
      <div class="row q-mt-lg justify-end q-gutter-sm">
        <q-btn flat label="Cancelar" no-caps rounded @click="resetForm" />
        <q-btn
          v-if="isEditMode"
          color="negative"
          label="Solicitar Exclusão"
          no-caps
          rounded
          outline
          @click="requestDelete"
        />
        <q-btn
          :style="{ backgroundColor: 'var(--system-color)' }"
          :label="isEditMode ? 'Atualizar' : 'Salvar'"
          type="submit"
          no-caps
          rounded
          unelevated
          class="q-px-md"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import EducationService from 'src/services/EducationService'

const router = useRouter()
const $q = useQuasar()

const searchQuery = ref('')
const searchResults = ref([])
const isEditMode = ref(false)
const editingId = ref(null)

const form = reactive({
  title: '',
  description: '',
  author: '',
  createdBy: localStorage.getItem('email') || 'teste@teste.com',
  contentType: '',
  fileType: '',
  textContent: '',
  url: '',
  imageFile: null,
  filePath: null,
  tags: '',
  courseName: '',
  moduleOrder: null,
  eventDate: null,
  eventTime: null,
  eventLocation: '',
})

/*  Buscar conteúdo existente (com validação) */
const searchContent = async () => {
  try {
    if (!searchQuery.value || searchQuery.value.trim() === '') {
      $q.notify({ type: 'warning', message: 'Digite algo para buscar.' })
      return
    }

    console.log('🔍 Buscando por termo:', searchQuery.value)
    const res = await EducationService.SearchEducations(searchQuery.value.trim())
    searchResults.value = res.data || []

    if (searchResults.value.length === 0) {
      $q.notify({ type: 'info', message: 'Nenhum conteúdo encontrado.' })
    }
  } catch (err) {
    console.error('❌ Erro na busca:', err)
    $q.notify({ type: 'negative', message: 'Erro ao buscar conteúdos.' })
  }
}

/* Carregar conteúdo para edição */
const loadForEdit = (item) => {
  Object.assign(form, item)
  editingId.value = item.id
  isEditMode.value = true
  searchResults.value = []
  $q.notify({ type: 'info', message: `Editando: ${item.title}` })
}

/*  Criar ou atualizar */
const saveContent = async () => {
  try {
    const formData = new FormData()
    Object.keys(form).forEach((key) => {
      const value = form[key]
      if (value !== null && value !== undefined && value !== '') {
        if (value instanceof File) formData.append(key, value, value.name)
        else formData.append(key, value)
      }
    })

    if (isEditMode.value && editingId.value) {
      await EducationService.UpdateEducation(editingId.value, formData)
      $q.notify({ type: 'positive', message: 'Conteúdo atualizado e enviado para moderação!' })
    } else {
      await EducationService.CreateEducation(formData)
      $q.notify({ type: 'positive', message: 'Conteúdo enviado para moderação!' })
    }

    resetForm()
    router.push('/education/menu')
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao salvar conteúdo.' })
  }
}

/*  Solicitar exclusão */
const requestDelete = async () => {
  try {
    const email = localStorage.getItem('email') || 'usuario@teste.com'
    await EducationService.RequestDeleteEducation(editingId.value, email)
    $q.notify({ type: 'warning', message: 'Solicitação de exclusão enviada para moderação!' })
    resetForm()
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao solicitar exclusão.' })
  }
}

/* Limpar formulário */
const resetForm = () => {
  Object.keys(form).forEach((key) => (form[key] = ''))
  isEditMode.value = false
  editingId.value = null
  searchResults.value = []
  searchQuery.value = ''
}
</script>
