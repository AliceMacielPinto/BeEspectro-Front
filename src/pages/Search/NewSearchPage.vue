<template>
  <q-page class="cadastro-pesquisa-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">CADASTRAR PESQUISA</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.titulo" label="Título" outlined required />
      <q-input v-model="form.subTitle" label="SubTítulo" outlined required />
      <q-input v-model="form.descricao" label="Descrição" type="textarea" outlined required />
      <q-input v-model="form.autor" label="Autor" outlined required />

      <!-- Upload estilizado -->
      <q-card class="q-mt-md cursor-pointer upload-card" @click="selectFile">
        <div class="row items-center justify-center q-pa-lg text-center column">
          <q-icon name="cloud_upload" size="40px" color="primary" />
          <div class="text-subtitle2 q-mt-sm">Clique para inserir arquivo</div>
          <div class="text-caption text-grey-7">PDF, MP3, DOC, DOCX</div>
          <div v-if="form.arquivo" class="text-primary text-caption q-mt-xs">
            {{ form.arquivo.name }}
          </div>
        </div>
      </q-card>
      <input
        ref="fileInput"
        type="file"
        accept=".pdf,.mp3,.doc,.docx"
        class="hidden"
        @change="onFileAdded"
      />

      <!-- Botão salvar -->
      <div class="row justify-center q-mt-lg">
        <q-btn
          label="Salvar"
          :style="{ backgroundColor: 'var(--system-color)' }"
          type="submit"
          rounded
          class="q-px-xl"
        />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import BeEspectroService from 'src/services/BeEspectroService'

export default {
  name: 'CadastroPesquisaPage',
  data() {
    return {
      form: {
        titulo: '',
        subTitle: '',
        descricao: '',
        autor: '',
        arquivo: null,
      },
      userEmail: localStorage.getItem('email') || '',
    }
  },
  methods: {
    selectFile() {
      this.$refs.fileInput.click()
    },
    onFileAdded(event) {
      this.form.arquivo = event.target.files[0] || null
    },
    async fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => resolve(reader.result)
        reader.onerror = (error) => reject(error)
      })
    },
    async onSubmit() {
      try {
        if (!this.userEmail) {
          this.$q.notify({ type: 'negative', message: 'Usuário não autenticado.' })
          return
        }

        let fileBase64 = null
        if (this.form.arquivo) {
          fileBase64 = await this.fileToBase64(this.form.arquivo)
        }

        const user = {
          Title: this.form.titulo,
          SubTitle: this.form.subTitle,
          Description: this.form.descricao,
          Author: this.form.autor,
          File: fileBase64,
          Status: 'AGUARDANDO APROVAÇÃO',
          UserCreation: this.userEmail,
          TypeOfFile: this.form.arquivo ? this.form.arquivo.name.split('.').pop() : '',
          Link: '',
          DateCreation: new Date().toISOString(),
        }

        await BeEspectroService.CreateSearch(user)

        this.$q.notify({ type: 'positive', message: 'Pesquisa cadastrada com sucesso!' })
        this.$router.push('/pesquisas')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao cadastrar pesquisa.' })
        console.error(err)
      }
    },
  },
}
</script>

<style scoped>
.cadastro-pesquisa-page {
  min-height: 100vh;
}

.upload-card {
  border: 2px dashed #ccc;
  border-radius: 12px;
  transition: border-color 0.3s ease;
}

.upload-card:hover {
  border-color: var(--q-primary);
  background: #f9f9f9;
}

.hidden {
  display: none;
}
</style>
