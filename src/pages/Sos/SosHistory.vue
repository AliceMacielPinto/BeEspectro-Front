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
      <div class="text-h6 text-primary">Histórico de Alertas</div>

      <div class="row items-center q-gutter-sm">
        <q-select
          dense
          outlined
          v-model="days"
          :options="dayOptions"
          emit-value
          map-options
          style="width: 160px"
          label="Período"
        />
        <q-btn
          icon="refresh"
          :loading="loading"
          label="Atualizar"
          color="primary"
          no-caps
          @click="load"
        />
      </div>
    </div>

    <q-card flat bordered>
      <!-- Filtros -->
      <div class="row items-center q-pa-sm q-gutter-sm">
        <q-input
          dense
          outlined
          v-model="search"
          debounce="300"
          placeholder="Buscar por mensagem ou e-mail"
          clearable
          style="max-width: 340px"
          prepend-inner-icon="search"
        />
      </div>

      <q-separator />

      <q-table
        flat
        :rows="filteredRows"
        :columns="columns"
        row-key="id"
        :loading="loading"
        :pagination="pagination"
        @update:pagination="(val) => (pagination = val)"
        no-data-label="Nenhum alerta encontrado."
        :rows-per-page-options="[5, 10, 20, 50]"
        :grid="$q.screen.lt.md"
      >
        <!-- ===== Desktop (tabela) ===== -->
        <template #body="props" v-if="!$q.screen.lt.md">
          <q-tr :props="props">
            <q-td key="createdAt" :props="props">
              {{ formatDate(props.row.createdAt) }}
            </q-td>

            <q-td key="message" :props="props" class="truncate-2">
              {{ props.row.message || '—' }}
            </q-td>

            <q-td key="location" :props="props">
              <q-btn
                v-if="props.row.latitude != null && props.row.longitude != null"
                dense
                outline
                size="sm"
                icon="map"
                label="Mapa"
                color="primary"
                type="a"
                :href="mapUrl(props.row.latitude, props.row.longitude)"
                target="_blank"
              />
              <span v-else class="text-grey">—</span>
            </q-td>

            <q-td key="recipients" :props="props">
              <div class="row q-col-gutter-xs wrap-chips">
                <div v-for="(r, i) in displayRecipients(props.row)" :key="i" class="col-auto">
                  <q-chip
                    size="sm"
                    :color="statusColor(r.deliveryStatus)"
                    text-color="white"
                    :icon="statusIcon(r.deliveryStatus)"
                    :title="recipientTip(r)"
                  >
                    {{ channelLabel(r.channel) }}
                  </q-chip>
                </div>
              </div>

              <q-btn
                flat
                dense
                icon="expand_more"
                class="q-mt-xs"
                label="Detalhes"
                @click="toggleExpand(props.row)"
              />
            </q-td>
          </q-tr>

          <!-- Detalhes -->
          <q-tr v-if="expanded[props.row.id]" :props="props">
            <q-td :colspan="props.cols.length">
              <div class="q-pa-sm bg-grey-1 rounded-borders">
                <div class="text-subtitle2 q-mb-sm">Mensagem</div>
                <div class="q-mb-sm">{{ props.row.message || '—' }}</div>

                <q-separator class="q-my-sm" />

                <div class="text-subtitle2 q-mb-sm">Destinatários</div>
                <q-markup-table dense flat bordered>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>E-mail</th>
                      <th>Telefone</th>
                      <th>Canal</th>
                      <th>Status</th>
                      <th>Enviado em</th>
                      <th>Resposta</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(r, i) in displayRecipients(props.row)" :key="i">
                      <td>{{ r.contactName || '—' }}</td>
                      <td>{{ r.contactEmail || '—' }}</td>
                      <td>{{ r.contactPhone || '—' }}</td>
                      <td>{{ channelLabel(r.channel) }}</td>
                      <td>
                        <q-chip
                          size="sm"
                          :color="statusColor(r.deliveryStatus)"
                          text-color="white"
                          :icon="statusIcon(r.deliveryStatus)"
                        >
                          {{ r.deliveryStatus }}
                        </q-chip>
                      </td>
                      <td>{{ r.sentAt ? formatDate(r.sentAt) : '—' }}</td>
                      <td class="text-wrap">{{ r.deliveryResponse || '—' }}</td>
                    </tr>
                  </tbody>
                </q-markup-table>
              </div>
            </q-td>
          </q-tr>
        </template>

        <!-- ===== Mobile (cards) ===== -->
        <template #item="props" v-else>
          <div class="q-pa-xs col-12">
            <q-card flat bordered class="q-pa-sm">
              <div class="text-caption text-grey-7">
                {{ formatDate(props.row.createdAt) }}
              </div>

              <div class="text-body2 q-mt-xs truncate-3">
                {{ props.row.message || '—' }}
              </div>

              <div class="row items-center q-gutter-sm q-mt-sm">
                <q-btn
                  v-if="props.row.latitude != null && props.row.longitude != null"
                  dense
                  outline
                  size="sm"
                  icon="map"
                  label="Mapa"
                  color="primary"
                  type="a"
                  :href="mapUrl(props.row.latitude, props.row.longitude)"
                  target="_blank"
                />
                <q-badge v-else color="grey-5" text-color="black">Sem localização</q-badge>
              </div>

              <div class="row q-col-gutter-xs q-mt-sm wrap-chips">
                <div v-for="(r, i) in displayRecipients(props.row)" :key="i" class="col-auto">
                  <q-chip
                    size="sm"
                    :color="statusColor(r.deliveryStatus)"
                    text-color="white"
                    :icon="statusIcon(r.deliveryStatus)"
                  >
                    {{ channelLabel(r.channel) }}
                  </q-chip>
                </div>
              </div>

              <q-expansion-item
                dense
                expand-separator
                icon="expand_more"
                label="Detalhes"
                class="q-mt-xs"
              >
                <div class="q-mt-xs q-gutter-xs">
                  <div class="text-caption"><b>Mensagem:</b> {{ props.row.message || '—' }}</div>
                  <q-separator />
                  <div class="text-caption text-bold q-mt-xs">Destinatários</div>
                  <div
                    v-for="(r, i) in displayRecipients(props.row)"
                    :key="i"
                    class="text-caption q-py-xs"
                  >
                    <div><b>Nome:</b> {{ r.contactName || '—' }}</div>
                    <div><b>Email:</b> {{ r.contactEmail || '—' }}</div>
                    <div><b>Telefone:</b> {{ r.contactPhone || '—' }}</div>
                    <div><b>Canal:</b> {{ channelLabel(r.channel) }}</div>
                    <div><b>Status:</b> {{ r.deliveryStatus }}</div>
                    <div><b>Enviado:</b> {{ r.sentAt ? formatDate(r.sentAt) : '—' }}</div>
                    <div class="text-wrap"><b>Resposta:</b> {{ r.deliveryResponse || '—' }}</div>
                    <q-separator />
                  </div>
                </div>
              </q-expansion-item>
            </q-card>
          </div>
        </template>
      </q-table>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { date } from 'quasar'
import SosService from 'src/services/SosService'

const loading = ref(false)
const rows = ref([])
const search = ref('')
const days = ref(7)
const expanded = ref({})

const dayOptions = [
  { label: '7 dias', value: 7 },
  { label: '30 dias', value: 30 },
  { label: '90 dias', value: 90 },
  { label: 'Todos', value: 36500 },
]

const columns = [
  { name: 'createdAt', label: 'Data', field: 'createdAt', align: 'left', sortable: true },
  { name: 'message', label: 'Mensagem', field: 'message', align: 'left' },
  { name: 'location', label: 'Localização', field: 'location', align: 'left' },
  { name: 'recipients', label: 'Entregas', field: 'recipients', align: 'left' },
]

const pagination = ref({
  page: 1,
  rowsPerPage: 10,
  sortBy: 'createdAt',
  descending: true,
})

function formatDate(iso) {
  try {
    return date.formatDate(iso, 'DD/MM/YYYY HH:mm')
  } catch {
    return iso || ''
  }
}
function mapUrl(lat, lng) {
  return `https://maps.google.com/?q=${String(lat)},${String(lng)}`
}

function statusColor(s) {
  switch ((s || '').toLowerCase()) {
    case 'sent':
    case 'delivered':
      return 'positive'
    case 'queued':
      return 'warning'
    case 'failed':
      return 'negative'
    default:
      return 'grey'
  }
}
function statusIcon(s) {
  switch ((s || '').toLowerCase()) {
    case 'sent':
    case 'delivered':
      return 'check'
    case 'queued':
      return 'schedule'
    case 'failed':
      return 'error'
    default:
      return 'help'
  }
}
function channelLabel(c) {
  const v = String(c || '').toLowerCase()
  if (v === 'email') return 'E-mail'
  if (v === 'call' || v === 'ligacao' || v === 'ligação') return 'Ligação'
  return v // fallback (não deveria aparecer)
}
function recipientTip(r) {
  const p = []
  if (r.contactName) p.push(r.contactName)
  if (r.contactEmail) p.push(r.contactEmail)
  if (r.contactPhone) p.push(r.contactPhone)
  return p.join(' • ')
}
function toggleExpand(row) {
  expanded.value[row.id] = !expanded.value[row.id]
}

/**
 * Exibe só e-mail e ligação, ocultando sms/whatsapp.
 */
function displayRecipients(row) {
  const allowed = new Set(['email', 'call', 'ligacao', 'ligação'])
  return (row?.recipients || []).filter((r) => allowed.has(String(r.channel || '').toLowerCase()))
}

const filteredRows = computed(() => {
  const txt = (search.value || '').toLowerCase().trim()
  if (!txt) return rows.value
  return rows.value.filter(
    (r) =>
      (r.message || '').toLowerCase().includes(txt) ||
      (r.userEmail || '').toLowerCase().includes(txt),
  )
})

async function load() {
  loading.value = true
  try {
    const res = await SosService.getHistory({ days: days.value })
    rows.value = Array.isArray(res?.data?.items) ? res.data.items : res?.data || []
    expanded.value = {}
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.rounded-borders {
  border-radius: 12px;
}
.text-wrap {
  white-space: normal;
  word-break: break-word;
}
.truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.truncate-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.wrap-chips {
  flex-wrap: wrap;
}
</style>
