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
      <q-input v-model="form.descricao" label="Descrição" type="textarea" outlined required />
      <q-input v-model="form.Organizador" label="Organizador" outlined required />
      <q-input v-model="form.StartDate" label="Data Início" outlined required />
      <q-input v-model="form.EndDate" label="Data Fim" outlined required />
      <q-input v-model="form.Localization" label="Localização" outlined required />
      <q-input
        v-model="form.ExtraInfos"
        label="Informações Extras"
        type="textarea"
        outlined
        required
      />

      <!-- Upload ou Download -->
      <q-card class="q-mt-md cursor-pointer upload-card">
        <div class="row items-center justify-center q-pa-lg text-center column">
          <!-- Se já existir um arquivo em Base64, mostra botão de download -->
          <template v-if="form.arquivo && typeof form.arquivo === 'string'">
            <q-icon name="description" size="40px" color="primary" />
            <div class="text-subtitle2 q-mt-sm">Imagem disponível</div>
            <q-btn
              color="primary"
              label="Baixar Imagem"
              class="q-mt-sm"
              @click="downloadFile"
              rounded
            />
          </template>

          <!-- Caso contrário, mostra o upload -->
          <template v-else>
            <q-icon name="cloud_upload" size="40px" color="primary" />
            <div class="text-subtitle2 q-mt-sm">Clique para substituir a imagem</div>
            <div class="text-caption text-grey-7">PNG, JPG, JPEG</div>
            <div v-if="form.arquivo && form.arquivo.name" class="text-primary text-caption q-mt-xs">
              {{ form.arquivo.name }}
            </div>
            <q-btn
              flat
              label="Selecionar arquivo"
              color="primary"
              class="q-mt-sm"
              @click="selectFile"
            />
          </template>
        </div>
      </q-card>

      <input
        ref="fileInput"
        type="file"
        accept=".png,.jpg,.jpeg"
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
  name: 'EditarEventoPage',
  data() {
    return {
      form: null,
      userEmail: localStorage.getItem('email') || '',
    }
  },
  async mounted() {
    const id = this.$route.params.id
    try {
      const evento = await BeEspectroService.GetEvent(id)
      console.log('EVENTO: ', evento)
      this.form = {
        titulo: evento.data.title,
        descricao: evento.data.description,
        Organizador: evento.data.organizer,
        StartDate: evento.data.startDate,
        arquivo: evento.data.file,
        EndDate: evento.data.endDate,
        Localization: evento.data.localization,
        ExtraInfos: evento.data.extraInfos,
        extensao: evento.data.typeOfFile,
      }
    } catch (err) {
      this.$q.notify({ type: 'negative', message: 'Erro ao carregar evento.' })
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
      link.download = `arquivo.${this.form.extensao || 'png'}` // usa extensão correta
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

        const event = {
          Title: this.form.titulo,
          Description: this.form.descricao,
          AuOrganizadorthor: this.form.autor,
          StartDate: this.form.StartDate,
          EndDate: this.form.EndDate,
          Localization: this.form.Localization,
          ExtraInfos: this.form.ExtraInfos,
          File: fileBase64,
          // UserCreation: this.userEmail,
          TypeOfFile: typeOfFile,
          //  DateCreation: new Date().toISOString(),
        }

        await BeEspectroService.UpdateEvent(id, event)

        this.$q.notify({ type: 'positive', message: 'Evento atualizado com sucesso!' })
        this.$router.push('/eventos')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao atualizar evento.' })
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
