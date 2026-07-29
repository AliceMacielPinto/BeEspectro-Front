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

    <div class="text-h6 text-primary q-mb-md">Configurações do SOS</div>

    <div class="row q-col-gutter-md">
      <!-- Form -->
      <div class="col-12 col-md-7">
        <q-card flat bordered class="q-pa-md">
          <div class="text-subtitle1 q-mb-sm">Mensagem e Instruções</div>

          <q-input
            v-model="form.defaultMessage"
            label="Mensagem padrão para os contatos *"
            type="textarea"
            outlined
            autogrow
            counter
            :maxlength="500"
            dense
          />

          <q-input
            v-model="form.firstAidInstructions"
            class="q-mt-md"
            label="Instruções de primeiros socorros (opcional)"
            type="textarea"
            outlined
            autogrow
            counter
            :maxlength="4000"
            dense
          />

          <!-- Botão Salvar foi movido para cá -->
          <div class="row justify-end q-mt-md">
            <q-btn
              color="primary"
              icon="save"
              label="Salvar"
              no-caps
              :loading="saving"
              :disable="!isDirty"
              @click="save"
            />
          </div>

          <q-separator class="q-my-md" />

          <div class="text-subtitle1 q-mb-sm">Preferências de Ativação</div>
          <div class="row items-center q-gutter-sm">
            <q-toggle v-model="form.enableVoiceActivation" label="Ativar por voz" />
            <q-toggle
              v-model="form.enableLongPressActivation"
              label="Ativar por pressão prolongada"
            />
            <q-toggle v-model="form.allowOfflineQueue" label="Permitir fila offline" />
          </div>

          <q-banner
            v-if="!form.enableVoiceActivation && !form.enableLongPressActivation"
            rounded
            class="bg-orange-2 text-orange-10 q-mt-md"
          >
            Nenhum modo de ativação selecionado. O SOS só poderá ser disparado pela interface.
          </q-banner>
        </q-card>
      </div>

      <!-- Preview -->
      <div class="col-12 col-md-5">
        <q-card flat bordered class="q-pa-md">
          <div class="text-subtitle1 q-mb-sm">Pré-visualização do alerta</div>

          <q-banner class="bg-grey-1 q-pa-md">
            <div class="text-weight-bold q-mb-xs">Alerta de Emergência</div>

            <div class="q-mb-sm">
              <span class="text-grey-9">Mensagem:</span><br />
              <span>
                {{ form.defaultMessage || 'Alerta de emergência enviado pelo BeEspectro.' }}
              </span>
            </div>

            <div v-if="form.firstAidInstructions" class="q-mt-sm">
              <span class="text-grey-9">Instruções de primeiros socorros:</span><br />
              <span class="text-body2">{{ form.firstAidInstructions }}</span>
            </div>
          </q-banner>

          <q-separator class="q-my-md" />

          <div class="text-caption text-grey-8">
            <q-icon name="info" class="q-mr-xs" />
            O link de localização (Google Maps) é incluído automaticamente quando a posição estiver
            disponível no momento do disparo.
          </div>
        </q-card>

        <q-card flat bordered class="q-pa-md q-mt-md">
          <div class="text-subtitle2 q-mb-sm">Modos ativos</div>

          <div class="row q-col-gutter-sm">
            <div class="col-12">
              <q-chip
                square
                :color="form.enableVoiceActivation ? 'positive' : 'grey-5'"
                text-color="white"
                icon="keyboard_voice"
              >
                Voz {{ form.enableVoiceActivation ? 'ativada' : 'desativada' }}
              </q-chip>
            </div>

            <div class="col-12">
              <q-chip
                square
                :color="form.enableLongPressActivation ? 'positive' : 'grey-5'"
                text-color="white"
                icon="touch_app"
              >
                Pressão prolongada {{ form.enableLongPressActivation ? 'ativada' : 'desativada' }}
              </q-chip>
            </div>

            <div class="col-12">
              <q-chip
                square
                :color="form.allowOfflineQueue ? 'primary' : 'grey-5'"
                text-color="white"
                icon="cloud_off"
              >
                Fila offline {{ form.allowOfflineQueue ? 'permitida' : 'bloqueada' }}
              </q-chip>
            </div>
          </div>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import SosService from 'src/services/SosService'

const $q = useQuasar()

const saving = ref(false)
const loadedSnapshot = ref(null)

const form = ref({
  defaultMessage: '',
  firstAidInstructions: '',
  enableVoiceActivation: true,
  enableLongPressActivation: true,
  allowOfflineQueue: true,
})

const snapshot = (obj) => JSON.stringify(obj ?? {})
const isDirty = computed(() => snapshot(form.value) !== (loadedSnapshot.value ?? ''))

async function load() {
  try {
    const res = await SosService.getProfile()
    const data = res?.data ?? {}
    form.value = {
      defaultMessage: data.defaultMessage ?? 'Alerta de emergência enviado pelo BeEspectro.',
      firstAidInstructions: data.firstAidInstructions ?? '',
      enableVoiceActivation: data.enableVoiceActivation ?? true,
      enableLongPressActivation: data.enableLongPressActivation ?? true,
      allowOfflineQueue: data.allowOfflineQueue ?? true,
    }
    loadedSnapshot.value = snapshot(form.value)
  } catch {
    $q.notify({
      color: 'warning',
      message: 'Não foi possível carregar o perfil. Usando valores padrão.',
    })
    loadedSnapshot.value = snapshot(form.value)
  }
}

async function save() {
  if (!form.value.defaultMessage?.trim()) {
    $q.notify({ color: 'warning', message: 'Informe a mensagem padrão.' })
    return
  }
  saving.value = true
  try {
    await SosService.updateProfile({ ...form.value })
    loadedSnapshot.value = snapshot(form.value)
    $q.notify({ color: 'positive', message: 'Configurações salvas!' })
  } catch {
    $q.notify({ color: 'negative', message: 'Erro ao salvar configurações.' })
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>
