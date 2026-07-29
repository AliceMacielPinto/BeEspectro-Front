<template>
  <q-page class="q-pa-md bg-grey-2">
    <!-- Cabeçalho -->
    <div class="row items-center justify-between q-mb-md">
      <div class="row items-center">
        <q-btn flat round dense icon="arrow_back" @click="$router.back()" />
        <div class="text-h7 q-ml-sm">Mapa</div>
      </div>
      <q-btn
        :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
        label="Adicionar Lugar"
        @click="abrirModalAdicionar = true"
      />
    </div>

    <!-- Mapa -->
    <div id="map" style="height: 75vh; border-radius: 12px; overflow: hidden"></div>

    <!-- Modal de adicionar lugar -->
    <q-dialog v-model="abrirModalAdicionar" persistent>
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6 text-primary">Adicionar Lugar</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input v-model="novoLugar.placeName" label="Nome do Lugar" />
          <q-input v-model="novoLugar.adress" label="Endereço" />
          <q-select
            v-model="novoLugar.category"
            :options="opcoesCategorias"
            label="Categoria"
            emit-value
            map-options
            outlined
          />
          <q-input v-model="novoLugar.phone" label="Telefone" />
          <q-input v-model="novoLugar.openingHours" label="Horário de Funcionamento" />
          <q-input v-model="novoLugar.latitude" label="Latitude" readonly />
          <q-input v-model="novoLugar.longitude" label="Longitude" readonly />
          <q-input
            v-model="novoLugar.PlacesCharacteristics"
            label="Características (separe por vírgula)"
            hint="Ex: Rampas, Menu adaptado, Banheiro acessível"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)', color: 'white' }"
            label="Salvar"
            @click="criarLugar"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Modal de avaliação -->
    <q-dialog v-model="abrirModalAvaliacao">
      <q-card style="min-width: 400px">
        <q-card-section>
          <div class="text-h6 text-primary">Avaliar {{ lugarSelecionado?.placeName }}</div>
        </q-card-section>
        <q-card-section>
          <q-input v-model="novaAvaliacao.evaluationNote" label="Nota (1 a 5)" type="number" />
          <q-input v-model="novaAvaliacao.comment" type="textarea" label="Comentário" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn
            :style="{ backgroundColor: 'var(--system-color)' }"
            label="Salvar"
            @click="criarAvaliacao"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Notify } from 'quasar'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import PlacesService from 'src/services/PlacesServices'
import { nextTick } from 'vue'

// -------------------- VARIÁVEIS --------------------
const lugares = ref([])
const abrirModalAdicionar = ref(false)
const abrirModalAvaliacao = ref(false)
const lugarSelecionado = ref(null)
const map = ref(null)
const loading = ref(false)
let userEmail = localStorage.getItem('email') || ''

const novoLugar = ref({
  id: 0,
  placeName: '',
  adress: '',
  category: '',
  phone: '',
  openingHours: '',
  latitude: '',
  longitude: '',
  userCreation: userEmail,
  dateCreation: new Date().toISOString(),
})

const novaAvaliacao = ref({
  placeId: 0,
  evaluationNote: '',
  comment: '',
  userCreation: userEmail,
  dateCreation: new Date().toISOString(),
})

const opcoesCategorias = [
  { label: 'Lazer', value: 'Lazer' },
  { label: 'Restaurante', value: 'Restaurante' },
  { label: 'Educação', value: 'Educação' },
  { label: 'Saúde', value: 'Saúde' },
  { label: 'Compras', value: 'Compras' },
  { label: 'Transporte', value: 'Transporte' },
  { label: 'Serviços', value: 'Serviços' },
  { label: 'Outros', value: 'Outros' },
]

//const caracteristicasSelecionadas = ref([])

/*const opcoesCaracteristicas = [
  { label: 'Ambiente silencioso', value: 'Ambiente_silencioso' },
  { label: 'Rampas de acesso', value: 'Rampas de acesso' },
  { label: 'Banheiro acessível', value: 'Banheiro acessível' },
  { label: 'Cardápio adaptado', value: 'Cardápio adaptado' },
  { label: 'Profissionais capacitados', value: 'Profissionais capacitados' },
  { label: 'Sinalização inclusiva', value: 'Sinalização inclusiva' },
  { label: 'Espaço sensorial', value: 'Espaço sensorial' },
  { label: 'Área de descanso', value: 'Área de descanso' },
]*/

// -------------------- FUNÇÕES --------------------
const carregarLugares = async () => {
  try {
    loading.value = true
    const response = await PlacesService.GetAllPlaces()
    console.log('LUGARES: ', response)
    lugares.value = response.data
    renderizarMarcadores()
  } catch (error) {
    console.error('Erro ao carregar lugares:', error)
    Notify.create({
      type: 'negative',
      message: 'Erro ao carregar lugares. Tente novamente mais tarde.',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

const markers = ref([])

const renderizarMarcadores = () => {
  if (!map.value) return
  markers.value.forEach((marker) => map.value.removeLayer(marker))
  markers.value = []

  lugares.value.forEach((lugar) => {
    const popupContent = `
  <div style="font-family: 'Inter', sans-serif; max-width: 300px; padding: 8px;">
    <!-- Nome -->
    <h5 style="margin: 0 0 6px 0; font-size: 16px; font-weight: 700; color: #2c3e50;">
      ${lugar.placeName}
    </h5>

    <!-- Endereço -->
    <div style="font-size: 13px; color: #555; margin-bottom: 4px;">
      <i class="fas fa-map-marker-alt" style="color: #1976D2; margin-right: 4px;"></i>
      ${lugar.adress || 'Endereço não informado'}
    </div>

    <!-- Telefone -->
    <div style="font-size: 13px; color: #555; margin-bottom: 4px;">
      <i class="fas fa-phone-alt" style="color: #1976D2; margin-right: 4px;"></i>
      ${lugar.phone || 'Telefone não informado'}
    </div>

    <!-- Horário -->
    <div style="font-size: 13px; color: #555; margin-bottom: 4px;">
      <i class="fas fa-clock" style="color: #1976D2; margin-right: 4px;"></i>
      ${lugar.openingHours || 'Horário não informado'}
    </div>

    <!-- Categoria -->
    <div style="font-size: 13px; color: #555; margin-bottom: 4px;">
      <i class="fas fa-tag" style="color: #1976D2; margin-right: 4px;"></i>
      ${lugar.category || 'Sem categoria'}
    </div>

    <!-- Características -->
    <div style="font-size: 13px; color: #555; margin-bottom: 8px;">
      <i class="fas fa-list" style="color: #1976D2; margin-right: 4px;"></i>
      ${
        lugar.placesCharacteristics?.length > 0
          ? lugar.placesCharacteristics
          : 'Sem características'
      }
    </div>

    <!-- Avaliações -->
    <div style="border-top: 1px solid #eee; padding-top: 6px;">
      <div style="font-weight: 600; color: #2c3e50; margin-bottom: 4px;">
        Feedback
      </div>

      ${
        lugar.evaluation && lugar.evaluation.length > 0
          ? lugar.evaluation
              .map(
                (ev) => `
            <div style="display: flex; align-items: flex-start; margin-bottom: 6px;">
              <div style="
                width: 32px; height: 32px; border-radius: 50%;
                background-color: #e0e0e0; display: flex; align-items: center;
                justify-content: center; font-size: 14px; color: #555; flex-shrink: 0;
              ">
                <i class="fas fa-user"></i>
              </div>
              <div style="margin-left: 8px; flex: 1;">
                <div style="font-weight: 600; font-size: 13px;">${ev.userCreation}</div>
                <div style="font-size: 12px; color: #444;">${ev.comment || ''}</div>
                <div style="font-size: 12px; color: #fbc02d;">⭐ ${ev.evaluationNote}</div>
              </div>
            </div>
          `,
              )
              .join('')
          : '<div style="font-size: 12px; color: #777;">Ainda não há avaliações</div>'
      }
    </div>

    <!-- Botão Avaliar -->
    <div style="text-align: right; margin-top: 10px;">
      <button
        class="q-btn q-btn-item non-selectable no-outline q-btn--flat q-btn--round"
        style="
          background-color: #43A047;
          color: white;
          border: none;
          border-radius: 20px;
          padding: 6px 16px;
          font-size: 13px;
          cursor: pointer;
        "
        onclick="window.dispatchEvent(new CustomEvent('abrirAvaliacao', { detail: ${lugar.id} }))"
      >
        ⭐ Avaliar
      </button>
    </div>
  </div>
`

    const lat = parseFloat(lugar.latitude)
    const lon = parseFloat(lugar.longitude)

    if (!isNaN(lat) && !isNaN(lon)) {
      // Define o ícone de acordo com a categoria
      const getIconByCategory = (category) => {
        const iconMap = {
          Lazer: 'fa-tree',
          Restaurante: 'fa-utensils',
          Educação: 'fa-school',
          Saúde: 'fa-hospital',
          Compras: 'fa-shopping-bag',
          Transporte: 'fa-bus',
          Serviços: 'fa-briefcase',
          Outros: 'fa-map-marker-alt',
        }

        const iconName = iconMap[category] || 'fa-map-marker-alt'

        return L.divIcon({
          className: 'custom-marker',
          html: `
      <div class="marker-pin">
        <i class="fa-solid ${iconName}"></i>
      </div>
    `,
          iconSize: [30, 42],
          iconAnchor: [15, 42],
          popupAnchor: [0, -40],
        })
      }

      // Cria o marcador com o ícone da categoria
      const marker = L.marker([lat, lon], { icon: getIconByCategory(lugar.category) })
        .addTo(map.value)
        .bindPopup(popupContent)

      markers.value.push(marker)
    }
  })

  // Detecta abertura do popup e ativa botão Avaliar
  map.value.on('popupopen', async (e) => {
    const popup = e.popup
    const btn = popup.getElement().querySelector('.btn-avaliar')
    const id = btn?.dataset?.id
    if (!id) return

    // Carrega avaliações
    const avaliacoes = await carregarAvaliacoes(id)

    // Monta o HTML das avaliações
    const avaliacoesHtml = avaliacoes.length
      ? avaliacoes
          .map(
            (av) => `
        <div class="avaliacao-item">
          <strong>⭐ ${av.evaluationNote}</strong>
          <p>${av.comment}</p>
          <small>${av.userCreation}</small>
        </div>
      `,
          )
          .join('')
      : '<div class="sem-avaliacao">Nenhuma avaliação ainda.</div>'

    // Atualiza container de avaliações existente
    const avaliacoesContainer = popup
      .getElement()
      .querySelector(`#avaliacoes-${id} .avaliacoes-itens`)
    if (avaliacoesContainer) {
      avaliacoesContainer.innerHTML = avaliacoesHtml
    }

    // Configura botão Avaliar
    if (btn) {
      btn.onclick = () => {
        const lugar = lugares.value.find((x) => x.id == id)
        if (lugar) {
          lugarSelecionado.value = lugar
          novaAvaliacao.value.placeId = id
          abrirModalAvaliacao.value = true
        }
      }
    }
  })
}

/*const validarCamposLugar = () => {
  const obrigatorios = [
    { campo: novoLugar.value.placeName, nome: 'Nome do Lugar' },
    { campo: novoLugar.value.adress, nome: 'Endereço' },
    { campo: novoLugar.value.category, nome: 'Categoria' },
    { campo: novoLugar.value.latitude, nome: 'Latitude' },
    { campo: novoLugar.value.longitude, nome: 'Longitude' },
  ]

  const faltando = obrigatorios.filter((x) => !x.campo || x.campo.trim() === '')
  if (faltando.length > 0) {
    Notify.create({
      type: 'warning',
      message: `Preencha os campos obrigatórios: ${faltando.map((x) => x.nome).join(', ')}`,
      position: 'top',
    })
    return false
  }
  return true
}*/

const criarLugar = async () => {
  try {
    /* const caracteristicasArray = caracteristicasSelecionadas.value.map((nome) => ({
      placeId: 0,
      characteristicsName: nome,
      dateCreation: new Date().toISOString(),
      userCreation: novoLugar.value.userCreation,
    }))*/

    const lugarData = {
      ...novoLugar.value,
    }

    console.log('LUGAR NOVO: ', lugarData)
    await PlacesService.CreatePlace(lugarData) // envia JSON
    abrirModalAdicionar.value = false
    await carregarLugares()
  } catch (error) {
    console.error('Erro ao criar lugar:', error)
    if (error.response) {
      alert(`Erro ao criar lugar: ${error.response.data[0]?.message || error.response.statusText}`)
    } else {
      alert(`Erro ao criar lugar: ${error.message}`)
    }
  }
}

const criarAvaliacao = async () => {
  if (!novaAvaliacao.value.evaluationNote || !novaAvaliacao.value.comment) {
    Notify.create({
      type: 'warning',
      message: 'Preencha a nota e o comentário antes de salvar.',
      position: 'top',
    })
    return
  }

  try {
    loading.value = true
    console.log('Dados da avaliação antes de enviar:', novaAvaliacao.value)

    const formData = new FormData()
    Object.entries(novaAvaliacao.value).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        formData.append(key, value)
      }
    })

    // apenas para visualização:
    for (let [k, v] of formData.entries()) {
      console.log(`${k}: ${v}`)
    }

    console.log('AVALIAÇÃO: ', novaAvaliacao.value)

    await PlacesService.CreateEvaluation(novaAvaliacao.value)
    abrirModalAvaliacao.value = false
    novaAvaliacao.value.evaluationNote = ''
    novaAvaliacao.value.comment = ''
    Notify.create({
      type: 'positive',
      message: 'Avaliação enviada com sucesso!',
      position: 'top',
    })
    await carregarLugares()
  } catch (error) {
    console.error('Erro ao criar avaliação:', error)
    Notify.create({
      type: 'negative',
      message:
        error.response?.data?.message || 'Erro ao enviar avaliação. Tente novamente mais tarde.',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

const avaliacoesLugar = ref([])

const carregarAvaliacoes = async (placeId) => {
  try {
    const response = await PlacesService.GetEvaluationsByPlace(placeId)
    avaliacoesLugar.value = response.data
    console.log('Avaliações carregadas:', avaliacoesLugar.value)
    return avaliacoesLugar.value
  } catch (error) {
    console.error('Erro ao carregar avaliações:', error)
    avaliacoesLugar.value = []
    return []
  }
}

// -------------------- INICIALIZAÇÃO DO MAPA --------------------
onMounted(async () => {
  await nextTick()
  window.addEventListener('abrirAvaliacao', (e) => {
    const id = e.detail
    const lugar = lugares.value.find((x) => x.id == id)

    if (lugar) {
      lugarSelecionado.value = lugar
      novaAvaliacao.value.placeId = id
      abrirModalAvaliacao.value = true // ✅ agora abre!
    }
  })
  map.value = L.map('map').setView([-29.1678, -51.1792], 13)

  map.value.on('click', (e) => {
    const { lat, lng } = e.latlng
    novoLugar.value.latitude = lat.toFixed(6)
    novoLugar.value.longitude = lng.toFixed(6)

    if (window.tempMarker) {
      map.value.removeLayer(window.tempMarker)
    }
    window.tempMarker = L.marker([lat, lng]).addTo(map.value)
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map.value)

  await carregarLugares()
})
</script>

<style>
#map {
  width: 100%;
  height: 75vh;
}

.popup-lugar {
  font-family: 'Roboto', sans-serif;
  font-size: 14px;
  color: #333;
  width: 250px;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #1976d2;
  color: white;
  padding: 6px 10px;
  border-radius: 8px 8px 0 0;
}

.popup-nome {
  font-weight: bold;
  font-size: 15px;
}

.popup-categoria {
  background: #ffffff33;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 12px;
}

.popup-info {
  padding: 8px 10px;
  background: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-top: none;
}

.popup-info div {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.popup-info i {
  font-size: 16px;
  color: #1976d2;
  margin-right: 6px;
}

.popup-footer {
  text-align: right;
  padding: 8px;
  background: #fafafa;
  border: 1px solid #e0e0e0;
  border-top: none;
  border-radius: 0 0 8px 8px;
}

.btn-avaliar {
  background-color: #1976d2;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  font-size: 13px;
}

.btn-avaliar i {
  font-size: 16px;
  margin-right: 4px;
}

.btn-avaliar:hover {
  background-color: #1565c0;
}

.popup-avaliacoes {
  margin-top: 8px;
  padding: 6px 10px;
  background: #f3f6ff;
  border-radius: 8px;
  border: 1px solid #d0d8f0;
  max-height: 120px;
  overflow-y: auto;
}

.popup-avaliacoes-titulo {
  font-weight: bold;
  color: #1976d2;
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.popup-avaliacoes-titulo i {
  font-size: 18px;
  margin-right: 6px;
}

.avaliacao-item {
  border-top: 1px solid #e0e0e0;
  padding-top: 4px;
  margin-top: 4px;
}

.avaliacao-item p {
  margin: 2px 0;
  font-size: 13px;
  color: #444;
}
.custom-marker {
  display: flex;
  align-items: center;
  justify-content: center;
}

.marker-pin {
  position: relative;
  width: 30px;
  height: 30px;
  background-color: #1976d2; /* azul principal */
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.marker-pin::after {
  content: '';
  width: 14px;
  height: 14px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  position: absolute;
}

.marker-pin i {
  transform: rotate(45deg);
  font-size: 14px;
  color: white;
  z-index: 2;
}
</style>
