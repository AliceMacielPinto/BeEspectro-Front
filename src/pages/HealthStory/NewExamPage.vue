<template>
  <q-page class="cadastro-pesquisa-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">CADASTRAR EXAME</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.title" label="Título" outlined required />
      <q-input v-model="form.description" label="Descrição" outlined required />
      <q-input v-model="form.observation" label="Observação" type="textarea" outlined required />
      <q-input v-model="form.responsibleDoctor" label="Médico responsável" outlined required />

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
import HealthStoryServices from 'src/services/HealthStoryService'

export default {
  name: 'CadastroExamePage',
  data() {
    return {
      form: {
        title: '',
        description: '',
        observation: '',
        responsibleDoctor: '',
        arquivo: null,
      },
      userEmail: localStorage.getItem('email') || '',
    }
  },
  methods: {
    selectFile() {
      this.$refs.fileInput.click()
    },
    onFileAdded(exam) {
      this.form.arquivo = exam.target.files[0] || null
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

        const exam = {
          Title: this.form.title,
          Description: this.form.description,
          Observation: this.form.observation,
          ResponsibleDoctor: this.form.responsibleDoctor,
          File: fileBase64,
          UserCreation: this.userEmail,
          TypeOfFile: this.form.arquivo ? this.form.arquivo.name.split('.').pop() : '',
          Link: '',
          DateCreation: new Date().toISOString(),
        }

        await HealthStoryServices.CreateExam(exam)

        this.$q.notify({ type: 'positive', message: 'Exame cadastrado com sucesso!' })
        this.$router.push('/exames')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao cadastrar exame.' })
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
