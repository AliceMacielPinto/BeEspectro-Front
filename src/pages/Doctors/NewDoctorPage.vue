<template>
  <q-page class="cadastro-medico-page q-pa-md">
    <!-- Header -->
    <div class="row items-center q-mb-md">
      <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
      <div class="text-h7 q-ml-sm">CADASTRO DE MÉDICO</div>
    </div>

    <!-- Formulário -->
    <q-form @submit.prevent="onSubmit" class="q-gutter-md">
      <q-input v-model="form.name" label="Nome" outlined required />
      <q-input v-model="form.email" label="Email" type="email" outlined required />
      <q-input v-model="form.crm" label="CRM" outlined required />

      <!-- Especialidade como select -->
      <q-select
        v-model="form.specialty"
        :options="specialties"
        label="Especialidade"
        option-label="label"
        option-value="label"
        emit-value
        map-options
        outlined
        required
      />

      <q-input v-model="form.city" label="Cidade" outlined required />
      <q-input v-model="form.address" label="Endereço" outlined required />
      <q-input
        v-model.number="form.yearsExperience"
        label="Anos de Experiência"
        type="number"
        outlined
        required
      />
      <q-input v-model="form.phone" label="Telefone" outlined required />
      <q-input v-model="form.education" label="Formação" outlined />
      <q-input v-model="form.approach" label="Abordagem" outlined />

      <!-- Upload de foto do médico -->
      <q-card class="q-mt-md cursor-pointer upload-card" @click="selectFile">
        <div class="row items-center justify-center q-pa-lg text-center column">
          <q-icon name="cloud_upload" size="40px" color="primary" />
          <div class="text-subtitle2 q-mt-sm">Clique para inserir foto</div>
          <div class="text-caption text-grey-7">JPEG, PNG</div>
          <div v-if="form.photo" class="text-primary text-caption q-mt-xs">
            {{ form.photo.name }}
          </div>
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
        <q-btn label="Salvar" color="primary" type="submit" rounded class="q-px-xl" />
      </div>
    </q-form>
  </q-page>
</template>

<script>
import DoctorService from 'src/services/DoctorService'

export default {
  name: 'CadastroMedicoPage',
  data() {
    return {
      form: {
        name: '',
        email: '',
        crm: '',
        specialty: '',
        city: '',
        address: '',
        yearsExperience: 0,
        phone: '',
        photo: null,
        education: '',
        approach: '',
      },
      specialties: [
        { icon: 'favorite', label: 'Cardiologista' },
        { icon: 'medical_services', label: 'Dentista' },
        { icon: 'healing', label: 'Fisioterapeuta' },
        { icon: 'record_voice_over', label: 'Fonoaudiólogo' },
        { icon: 'restaurant', label: 'Nutricionista' },
        { icon: 'child_care', label: 'Pediatra' },
        { icon: 'school', label: 'Psicopedagogo' },
        { icon: 'psychology', label: 'Psicólogo' },
        { icon: 'self_improvement', label: 'Psiquiatra' },
        { icon: 'favorite_border', label: 'Terapeuta' },
        { icon: 'groups', label: 'Assistente Social' },
      ],
    }
  },
  methods: {
    selectFile() {
      this.$refs.fileInput.click()
    },
    onFileAdded(event) {
      this.form.photo = event.target.files[0] || null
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
        let photoBase64 = null
        if (this.form.photo) {
          photoBase64 = await this.fileToBase64(this.form.photo)
        }

        const medico = {
          Name: this.form.name,
          Email: this.form.email,
          CRM: this.form.crm,
          Specialty: this.form.specialty,
          City: this.form.city,
          Address: this.form.address,
          YearsExperience: this.form.yearsExperience,
          Phone: this.form.phone,
          PhotoUrl: photoBase64,
          Education: this.form.education,
          Approach: this.form.approach,
          DateCreation: new Date().toISOString(),
          Status: 'Pendente',
          Consultas: [],
        }

        await DoctorService.CreateMedico(medico)

        this.$q.notify({ type: 'positive', message: 'Médico cadastrado com sucesso!' })
        this.$router.push('/agendarConsulta')
      } catch (err) {
        this.$q.notify({ type: 'negative', message: 'Erro ao cadastrar médico.' })
        console.error(err)
      }
    },
  },
}
</script>

<style scoped>
.cadastro-medico-page {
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
