<template>
  <q-page padding class="bg-grey-2">
    <!-- Cabeçalho -->
    <div class="row items-center q-mb-sm">
      <q-btn
        flat
        dense
        icon="arrow_back"
        label="Voltar"
        color="black"
        no-caps
        @click="$router.push('/home')"
      />
    </div>

    <div class="row items-center justify-between q-mb-md">
      <div class="text-h6 text-primary">Contatos de Emergência</div>

      <div class="row items-center q-gutter-xs" style="flex-wrap: wrap">
        <q-btn
          dense
          color="primary"
          icon="group_add"
          label="Importar do Meu Círculo"
          no-caps
          @click="openImportDialog"
        />
        <q-btn
          dense
          color="primary"
          icon="add"
          label="Novo Contato"
          no-caps
          @click="openCreateDialog"
        />
      </div>
    </div>

    <!-- Lista -->
    <q-card flat bordered class="q-pa-sm">
      <q-table
        flat
        bordered
        dense
        :rows="contacts"
        :columns="columns"
        row-key="id"
        :loading="loading"
        no-data-label="Nenhum contato cadastrado"
        :rows-per-page-options="[5, 10, 0]"
        :grid="$q.screen.xs"
      >
        <!-- Ações no modo tabela (desktop) -->
        <template v-slot:body-cell-actions="props">
          <q-td align="right">
            <q-btn dense flat icon="edit" color="primary" @click="openEditDialog(props.row)" />
            <q-btn dense flat icon="delete" color="negative" @click="confirmDelete(props.row)" />
          </q-td>
        </template>

        <!-- Layout em cards (mobile) -->
        <template v-slot:item="props">
          <div class="q-pa-xs col-12">
            <q-card flat bordered class="q-pa-sm">
              <div class="row items-start no-wrap">
                <div class="col">
                  <div class="text-subtitle2">{{ props.row.name }}</div>
                  <div class="text-body2">{{ props.row.email }}</div>
                  <div class="text-caption text-grey-7">Telefone: {{ props.row.phone || '—' }}</div>
                  <div class="text-caption text-grey-7">
                    Canal: {{ channelText[props.row.preferredChannel] || '—' }}
                  </div>
                </div>
                <div class="col-auto">
                  <q-btn
                    dense
                    flat
                    round
                    icon="edit"
                    color="primary"
                    @click="openEditDialog(props.row)"
                  />
                  <q-btn
                    dense
                    flat
                    round
                    icon="delete"
                    color="negative"
                    @click="confirmDelete(props.row)"
                  />
                </div>
              </div>
            </q-card>
          </div>
        </template>
      </q-table>
    </q-card>

    <!-- Diálogo de criar/editar -->
    <q-dialog v-model="dialogOpen" persistent>
      <q-card :style="formCardStyle">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="contact_emergency" color="primary" size="md" />
          <div class="text-h6">
            {{ editMode ? 'Editar Contato' : 'Novo Contato' }}
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-md scroll" style="max-height: 70vh">
          <q-input v-model="form.name" label="Nome *" outlined dense />
          <q-input v-model="form.email" label="Email" type="email" outlined dense />
          <q-input v-model="form.phone" label="Telefone" outlined dense />

          <q-select
            v-model="form.preferredChannel"
            :options="[
              { label: 'Email', value: 'email' },
              { label: 'Ligação', value: 'call' },
            ]"
            option-value="value"
            option-label="label"
            emit-value
            map-options
            label="Canal Preferido"
            outlined
            dense
          />

          <q-toggle v-model="form.isPrimary" label="Contato Principal" />
          <q-toggle v-model="form.isActive" label="Ativo" />
        </q-card-section>

        <q-card-actions align="right" class="q-gutter-sm">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn color="primary" label="Salvar" @click="saveContact" :loading="saving" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Diálogo Importar do Meu Círculo -->
    <q-dialog v-model="importDialog" persistent>
      <q-card :style="importCardStyle">
        <q-card-section>
          <div class="text-h6">Importar Contatos do Meu Círculo</div>
          <div class="text-caption text-grey-7 q-mt-xs">
            Selecione os contatos que deseja adicionar à lista de emergência.
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section class="scroll" style="max-height: 60vh">
          <q-list separator>
            <q-item
              v-for="u in circleCandidates"
              :key="u.id"
              clickable
              v-ripple
              @click="toggleSelect(u)"
            >
              <q-item-section avatar>
                <q-avatar>
                  <img :src="u.photo || 'https://cdn.quasar.dev/img/boy-avatar.png'" />
                </q-avatar>
              </q-item-section>

              <q-item-section>
                <q-item-label>{{ u.name }}</q-item-label>
                <q-item-label caption>{{ u.email }}</q-item-label>
              </q-item-section>

              <q-item-section side>
                <q-checkbox v-model="u.selected" @click.stop />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="q-gutter-sm">
          <q-btn flat label="Cancelar" v-close-popup />
          <q-btn
            color="primary"
            label="Importar Selecionados"
            :disable="!circleCandidates.some((u) => u.selected)"
            @click="importSelected"
            :loading="importing"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import SosService from 'src/services/SosService'

const $q = useQuasar()

// estado
const contacts = ref([])
const loading = ref(false)
const saving = ref(false)
const importing = ref(false)

// diálogos
const dialogOpen = ref(false)
const importDialog = ref(false)
const editMode = ref(false)

// formulário
const form = ref({
  id: null,
  name: '',
  email: '',
  phone: '',
  preferredChannel: 'email', // padrão
  isPrimary: false,
  isActive: true,
})

// rótulos do canal (apenas email e ligação)
const channelText = {
  email: 'Email',
  call: 'Ligação',
}

// tabela
const columns = [
  { name: 'name', label: 'Nome', field: 'name', align: 'left', sortable: true },
  { name: 'email', label: 'Email', field: 'email', align: 'left' },
  { name: 'phone', label: 'Telefone', field: 'phone', align: 'left' },
  {
    name: 'preferredChannel',
    label: 'Canal',
    field: 'preferredChannel',
    align: 'left',
    format: (val) => channelText[val] || '—',
  },
  { name: 'actions', label: '', field: 'actions', align: 'right' },
]

// círculo
const circleCandidates = ref([])

/* ---------- Estilos responsivos dos cards ---------- */
const formCardStyle = computed(() =>
  $q.screen.lt.md ? { width: '92vw', maxWidth: '92vw' } : { width: '480px', maxWidth: '480px' },
)

const importCardStyle = computed(() =>
  $q.screen.lt.md ? { width: '92vw', maxWidth: '92vw' } : { width: '560px', maxWidth: '560px' },
)

/* ---------------- FUNÇÕES ---------------- */
async function loadContacts() {
  loading.value = true
  try {
    const res = await SosService.getContacts()
    contacts.value = res.data || []
  } catch {
    $q.notify({ color: 'negative', message: 'Erro ao carregar contatos.' })
  } finally {
    loading.value = false
  }
}

function openCreateDialog() {
  editMode.value = false
  Object.assign(form.value, {
    id: null,
    name: '',
    email: '',
    phone: '',
    preferredChannel: 'email',
    isPrimary: false,
    isActive: true,
  })
  dialogOpen.value = true
}

function openEditDialog(row) {
  editMode.value = true
  Object.assign(form.value, {
    id: row.id,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    preferredChannel: row.preferredChannel || 'email',
    isPrimary: !!row.isPrimary,
    isActive: row.isActive !== false,
  })
  dialogOpen.value = true
}

function onlyDigits(s) {
  return String(s || '').replace(/\D+/g, '')
}

async function saveContact() {
  if (!form.value.name?.trim()) {
    $q.notify({ color: 'warning', message: 'Informe o nome.' })
    return
  }

  const ch = form.value.preferredChannel
  const hasEmail = !!form.value.email?.trim()
  const phoneDigits = onlyDigits(form.value.phone)
  const hasPhone = phoneDigits.length >= 10 // BR: 10–11 sem DDI

  if (ch === 'email' && !hasEmail) {
    $q.notify({ color: 'warning', message: 'Para o canal Email, informe um e-mail.' })
    return
  }
  if (ch === 'call' && !hasPhone) {
    $q.notify({ color: 'warning', message: 'Para o canal Ligação, informe um telefone com DDD.' })
    return
  }

  // Normaliza para +55 quando usuário digita só DDD+número
  if (ch === 'call' && hasPhone && !form.value.phone.trim().startsWith('+')) {
    if (phoneDigits.length === 10 || phoneDigits.length === 11) {
      form.value.phone = '+55' + phoneDigits
    }
  }

  saving.value = true
  try {
    const payload = { ...form.value }
    if (editMode.value && form.value.id) {
      await SosService.updateContact(form.value.id, payload)
      $q.notify({ color: 'positive', message: 'Contato atualizado.' })
    } else {
      await SosService.createContact(payload)
      $q.notify({ color: 'positive', message: 'Contato criado.' })
    }
    dialogOpen.value = false
    await loadContacts()
  } catch {
    $q.notify({ color: 'negative', message: 'Erro ao salvar contato.' })
  } finally {
    saving.value = false
  }
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Remover Contato',
    message: `Deseja remover o contato "${row.name}"?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await SosService.deleteContact(row.id)
      $q.notify({ color: 'positive', message: 'Contato removido.' })
      await loadContacts()
    } catch {
      $q.notify({ color: 'negative', message: 'Erro ao excluir contato.' })
    }
  })
}

// ===== Importar do círculo =====
async function openImportDialog() {
  importDialog.value = true
  importing.value = true
  try {
    const res = await SosService.getCircleCandidates()
    circleCandidates.value = (res.data || []).map((u) => ({
      ...u,
      selected: false,
    }))
  } catch {
    $q.notify({ color: 'negative', message: 'Erro ao carregar contatos do círculo.' })
  } finally {
    importing.value = false
  }
}

function toggleSelect(user) {
  user.selected = !user.selected
}

async function importSelected() {
  const selected = circleCandidates.value.filter((u) => u.selected)
  if (!selected.length) return

  importing.value = true
  try {
    const rawAuth = localStorage.getItem('auth')
    const auth = rawAuth ? JSON.parse(rawAuth) : null
    const userEmail =
      auth?.user?.email || localStorage.getItem('userEmail') || localStorage.getItem('email') || ''

    const ids = selected.map((u) => Number(u.id)).filter((n) => Number.isFinite(n))
    // força canal padrão email na importação
    await SosService.importFromCircle({ userEmail, ids, DefaultChannel: 'email' })

    $q.notify({ color: 'positive', message: 'Contatos importados com sucesso.' })
    importDialog.value = false
    await loadContacts()
  } catch {
    $q.notify({ color: 'negative', message: 'Erro ao importar contatos.' })
  } finally {
    importing.value = false
  }
}

onMounted(loadContacts)
</script>

<style scoped>
.table-scroll {
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
</style>
