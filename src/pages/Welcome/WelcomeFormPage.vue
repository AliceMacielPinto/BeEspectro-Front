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
      class="q-mb-md"
      @click="$router.push('/welcome')"
    />

    <!-- Título -->
    <h5 class="text-bold q-mb-lg">
      {{ isEdit ? 'Editar Acolhimento' : 'Novo Acolhimento' }}
    </h5>

    <!-- Status de leitura (somente em edição) -->
    <div v-if="isEdit" class="row items-center q-mb-md">
      <span class="text-body2 q-mr-sm">Status:</span>
      <q-icon
        :name="form.isRead ? 'check_circle' : 'radio_button_unchecked'"
        :color="form.isRead ? 'green' : 'grey'"
        size="24px"
      />
      <span class="q-ml-sm">
        {{ form.isRead ? 'Já lido' : 'Não lido' }}
      </span>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="saveWelcome" class="q-gutter-md">
      <!-- Título -->
      <q-input
        v-model="form.title"
        outlined
        dense
        label="Título"
        :rules="[
          (val) => !!val || 'Campo obrigatório',
          (val) => val.length <= 80 || 'Máximo de 80 caracteres',
        ]"
      />

      <!-- Descrição -->
      <q-input v-model="form.description" outlined type="textarea" dense label="Descrição" />

      <!-- Tipo de Conteúdo -->
      <q-select
        v-model="form.contentType"
        outlined
        dense
        label="Tipo de conteúdo"
        :options="[
          { label: 'Texto', value: 'Text' },
          { label: 'Link', value: 'Link' },
          { label: 'Vídeo', value: 'Video' },
          { label: 'Imagem', value: 'Image' },
          { label: 'Arquivo', value: 'File' },
        ]"
        emit-value
        map-options
      />

      <!-- Campos condicionais -->
      <div v-if="form.contentType === 'Link' || form.contentType === 'Video'">
        <q-input v-model="form.url" outlined dense label="URL" />
      </div>

      <!-- Upload de Arquivo ou Imagem -->
      <div v-if="form.contentType === 'Image' || form.contentType === 'File'">
        <q-file
          v-model="form.uploadFile"
          outlined
          dense
          label="Selecione o arquivo"
          accept="image/*,.pdf,.doc,.docx,.png,.jpg,.jpeg"
          :clearable="true"
        >
          <template v-slot:append>
            <q-icon name="upload" color="primary" />
          </template>
        </q-file>
      </div>

      <!-- Campos extras -->
      <q-input
        v-model="form.altText"
        outlined
        dense
        label="Descrição alternativa (acessibilidade)"
      />
      <q-input v-model="form.transcript" outlined dense label="Transcrição (para vídeo)" />
      <q-input v-model="form.tags" outlined dense label="Tags" />

      <!-- Botões -->
      <div class="row justify-end q-gutter-sm">
        <q-btn label="Cancelar" color="grey" flat @click="$router.push('/welcome')" />
        <q-btn
          label="Salvar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          type="submit"
          class="q-px-md q-py-sm"
          style="border-radius: 20px"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import WelcomeService from 'src/services/WelcomeServices'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const isEdit = ref(false)
const form = ref({
  id: 0,
  title: '',
  description: '',
  contentType: 'Text',
  url: '',
  uploadFile: null,
  file: '',
  altText: '',
  transcript: '',
  tags: '',
  userCreation: localStorage.getItem('email') || 'joaquina@teste.com',
  dateCreation: '',
  isRead: false, // ✅ novo campo para refletir backend
})

// carregar dados para edição
onMounted(async () => {
  if (route.params.id) {
    isEdit.value = true
    try {
      const res = await WelcomeService.GetWelcome(route.params.id)
      form.value = res.data
    } catch (err) {
      console.error(err)
      $q.notify({ type: 'negative', message: 'Erro ao carregar acolhimento' })
    }
  }
})

// salvar ou atualizar
const saveWelcome = async () => {
  try {
    if (isEdit.value) {
      await WelcomeService.UpdateWelcome(route.params.id, form.value)
      $q.notify({ type: 'positive', message: 'Acolhimento atualizado com sucesso!' })
    } else {
      await WelcomeService.CreateWelcome(form.value)
      $q.notify({ type: 'positive', message: 'Acolhimento criado com sucesso!' })
    }
    router.push('/welcome')
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: 'Erro ao salvar acolhimento' })
  }
}
</script>
