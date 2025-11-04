<template>
  <q-page class="cadastro-pesquisa-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">EDITAR PESQUISA</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md" v-if="form">
      <q-input v-model="form.titulo" label="Título" outlined required />
      <q-input v-model="form.subTitle" label="SubTítulo" outlined required />
      <q-input v-model="form.descricao" label="Descrição" type="textarea" outlined required />
      <q-input v-model="form.autor" label="Autor" outlined required />

      <!-- Status só aparece se typeOfUser for 5 -->
      <q-select
        v-if="typeOfUser == 5"
        v-model="form.status"
        :options="statusOptions"
        label="Status"
        outlined
        required
      />

      <!-- Upload ou Download -->
      <q-card class="q-mt-md cursor-pointer upload-card">
        <div class="row items-center justify-center q-pa-lg text-center column">
          <!-- Se já existir um arquivo em Base64, mostra botão de download -->
          <template v-if="form.arquivo && typeof form.arquivo === 'string'">
            <q-icon name="description" size="40px" color="primary" />
            <div class="text-subtitle2 q-mt-sm">Arquivo disponível</div>
            <q-btn
              :style="{ backgroundColor: 'var(--system-color)' }"
              label="Baixar Arquivo"
              class="q-mt-sm"
              @click="downloadFile"
              rounded
            />
          </template>

          <!-- Caso contrário, mostra o upload -->
          <template v-else>
            <q-icon name="cloud_upload" size="40px" color="primary" />
            <div class="text-subtitle2 q-mt-sm">Clique para substituir arquivo</div>
            <div class="text-caption text-grey-7">PDF, MP3, DOC, DOCX</div>
            <div v-if="form.arquivo && form.arquivo.name" class="text-primary text-caption q-mt-xs">
              {{ form.arquivo.name }}
            </div>
            <q-btn
              flat
              label="Selecionar arquivo"
              :style="{ backgroundColor: 'var(--system-color)' }"
              class="q-mt-sm"
              @click="selectFile"
            />
          </template>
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
  name: 'EditarPesquisaPage',
  data() {
    return {
      form: null,
      typeOfUser: localStorage.getItem('typeOfUser') || '',
      userEmail: localStorage.getItem('email') || '',
      statusOptions: ['AGUARDANDO APROVAÇÃO', 'APROVADO', 'REJEITADO'],
    }
  },
  async mounted() {
    const id = this.$route.params.id
    try {
      const pesquisa = await BeEspectroService.GetSearch(id)
      console.log('PESQUISA: ', pesquisa)
      this.form = {
        titulo: pesquisa.data.title,
        subTitle: pesquisa.data.subTitle,
        descricao: pesquisa.data.description,
        autor: pesquisa.data.author,
        arquivo: pesquisa.data.file,
        status: pesquisa.data.status,
        extensao: pesquisa.data.typeOfFile,
      }
    } catch (err) {
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar pesquisa.' })
      console.error(err)
    }
  },
  methods: {
    selectFile() {
      this.$refs.fileInput.click()
    },
    onFileAdded(event) {
      this.form.arquivo = event.target.files[0] || null
    },
    async downloadFile() {
      const base64 = this.form.arquivo
      const link = document.createElement('a')
      link.href = base64
      link.download = `arquivo.${this.form.extensao || 'pdf'}` // usa extensão correta
      link.click()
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
        const id = this.$route.params.id
        let fileBase64 = null
        let typeOfFile = this.form.extensao || ''

        // Só converte para base64 se for um arquivo novo
        if (this.form.arquivo instanceof File) {
          fileBase64 = await this.fileToBase64(this.form.arquivo)
          typeOfFile = this.form.arquivo.name.split('.').pop()
        } else {
          // Se não trocou o arquivo, mantém o existente
          fileBase64 = this.form.arquivo
        }

        // Pega pesquisa original para ver se o status mudou
        const original = await BeEspectroService.GetSearch(id)
        const oldStatus = original.data.status

        const search = {
          Title: this.form.titulo,
          SubTitle: this.form.subTitle,
          Description: this.form.descricao,
          Author: this.form.autor,
          File: fileBase64,
          Status: this.form.status,
          UserCreation: this.userEmail,
          TypeOfFile: typeOfFile,
          Link: '',
          DateCreation: new Date().toISOString(),
        }

        await BeEspectroService.UpdateSearch(id, search)
        console.log('EMAIL: ', original.data.userCreation)
        console.log('SERACHTITLE: ', this.form.titulo)
        console.log('STATUS: ', this.form.status)
        // Se status mudou, envia notificação para o UserCreation
        if (this.form.status !== oldStatus) {
          await BeEspectroService.SendStatusChangeNotification({
            email: original.data.userCreation,
            SearchTitle: this.form.titulo,
            NewStatus: this.form.status,
          })
        }

        this.$q.notify({ type: 'positive', message: 'Pesquisa atualizada com sucesso!' })
        this.$router.push('/pesquisas')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao atualizar pesquisa.' })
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
