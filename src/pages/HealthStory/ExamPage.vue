<template>
  <q-page class="cadastro-pesquisa-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">EXAME</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md" v-if="form">
      <q-input v-model="form.title" label="Título" outlined required />
      <q-input v-model="form.description" label="Descrição" outlined required />
      <q-input v-model="form.observation" label="Observação" type="textarea" outlined required />
      <q-input v-model="form.responsibleDoctor" label="Médico responsável" outlined required />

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
import HealthHistoryServices from 'src/services/HealthStoryService'

export default {
  name: 'ExamePage',
  data() {
    return {
      form: null,
      typeOfUser: localStorage.getItem('typeOfUser') || '',
      userEmail: localStorage.getItem('email') || '',
    }
  },
  async mounted() {
    const id = this.$route.params.id
    try {
      const exame = await HealthHistoryServices.GetExam(id)
      console.log('EXAME:  ', exame)
      this.form = {
        title: exame.data.title,
        description: exame.data.description,
        observation: exame.data.observation,
        responsibleDoctor: exame.data.responsibleDoctor,
        arquivo: exame.data.file,
        extensao: exame.data.typeOfFile,
      }
    } catch (err) {
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar exame.' })
      console.error(err)
    }
  },
  methods: {
    selectFile() {
      this.$refs.fileInput.click()
    },
    onFileAdded(exame) {
      this.form.arquivo = exame.target.files[0] || null
    },
    async downloadFile() {
      try {
        const base64 = this.form.arquivo
        if (!base64) {
          this.$q.notify({ type: 'negative', message: 'Nenhum arquivo para baixar.' })
          return
        }

        // Remove o prefixo "data:...;base64,"
        const parts = base64.split(',')
        const contentType = parts[0].split(':')[1].split(';')[0]
        const byteCharacters = atob(parts[1])
        const byteArrays = []

        for (let offset = 0; offset < byteCharacters.length; offset += 512) {
          const slice = byteCharacters.slice(offset, offset + 512)
          const byteNumbers = new Array(slice.length)
          for (let i = 0; i < slice.length; i++) {
            byteNumbers[i] = slice.charCodeAt(i)
          }
          byteArrays.push(new Uint8Array(byteNumbers))
        }

        const blob = new Blob(byteArrays, { type: contentType })
        const url = URL.createObjectURL(blob)

        const a = document.createElement('a')
        a.href = url
        a.download = `arquivo.${this.form.extensao || 'pdf'}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)

        URL.revokeObjectURL(url)
      } catch (err) {
        console.error(err)
        this.$q.notify({ type: 'negative', message: 'Erro ao gerar download.' })
      }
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

        const info = {
          Title: this.form.title,
          Description: this.form.description,
          Observation: this.form.observation,
          ResponsibleDoctor: this.form.responsibleDoctor,
          File: fileBase64,
          TypeOfFile: typeOfFile,
          Link: '',
        }

        await HealthHistoryServices.UpdateExam(id, info)

        this.$q.notify({ type: 'positive', message: 'Exame atualizado com sucesso!' })
        this.$router.push('/exames')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao atualizar exame.' })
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
