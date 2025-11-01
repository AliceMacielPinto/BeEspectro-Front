<template>
  <div v-if="contents.length > 0" class="cards-container">
    <q-card v-for="c in contents" :key="c.id" class="bg-grey-2 moderation-card">
      <!-- VISUALIZAR -->
      <q-btn
        v-if="c.filePath || c.url || c.imageFile || c.type === 'forum'"
        dense
        flat
        class="q-px-sm btn-visualizar"
        @click="$emit('view', c)"
      >
        <span class="text-primary text-bold">VISUALIZAR</span>
        <q-icon name="search" color="primary" size="16px" class="q-ml-xs" />
      </q-btn>

      <q-card-section>
        <!-- Título -->
        <div class="text-subtitle1 text-primary text-bold">
          {{ c.title }}
        </div>

        <!-- Subtítulo -->
        <div class="text-caption text-grey q-mt-xs">{{ c.author }} • {{ c.contentType }}</div>

        <!-- Chip de status + título do tópico (fórum) -->
        <div v-if="c.status" class="q-mt-xs row items-center no-wrap">
          <q-badge :color="statusColor(c.status)" outline class="q-px-sm">
            {{ c.status }}
          </q-badge>
          <span
            v-if="c.threadTitle && c.type === 'forum'"
            class="text-caption text-grey-7 q-ml-sm ellipsis"
            style="max-width: 70%"
            :title="c.threadTitle"
          >
            • {{ c.threadTitle }}
          </span>
        </div>

        <!-- Estados (outras abas) -->
        <div
          v-if="mode === 'approved' && (c.approvedAt || c.moderatedAt)"
          class="text-caption text-positive q-mt-xs"
        >
          ✅ Aprovado em:
          <strong>{{ formatDate(c.approvedAt || c.moderatedAt) }}</strong>
          <span v-if="c.approvedBy || c.moderator">
            • por <strong>{{ c.approvedBy || c.moderator }}</strong>
          </span>
        </div>

        <div
          v-else-if="mode === 'rejected' && c.moderatedAt"
          class="text-caption text-negative q-mt-xs"
        >
          ❌ Rejeitado em:
          <strong>{{ formatDate(c.moderatedAt) }}</strong
          ><br />
          Motivo: <strong>{{ c.rejectionReason }}</strong>
        </div>

        <!-- 🚩 Denúncias (apenas em 'reported' e 'pending') -->
        <div
          v-if="(mode === 'reported' || mode === 'pending') && isReported(c)"
          class="reports-box q-mt-sm"
        >
          <div class="row items-center justify-between q-mb-xs">
            <div class="text-caption text-grey-7">Denúncias ({{ getReports(c).length }})</div>
            <div class="text-caption">
              Última: <strong>{{ formatDate(c.reportedAt) }}</strong>
            </div>
          </div>

          <q-separator spaced />

          <q-list dense separator>
            <q-item
              v-for="r in getReports(c)"
              :key="(r.createdAt || '') + (r.reporterEmail || r.reporterName || '')"
              class="py-6"
            >
              <q-item-section>
                <div class="text-body2">
                  <q-icon name="flag" size="16px" class="q-mr-xs" />
                  <strong>{{ r.reporterName || r.reporterEmail || '—' }}</strong>
                  • {{ formatDate(r.createdAt) }}
                </div>
                <div class="text-caption q-mt-2">
                  <strong>Motivo:</strong> {{ r.parsed.reason }}
                </div>
                <div v-if="r.parsed.details" class="text-caption text-grey-7 q-mt-xs">
                  <strong>Descrição:</strong> {{ r.parsed.details }}
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </div>

        <!-- Descrição / texto -->
        <div class="q-mt-sm text-grey text-justify desc-truncate">
          {{ c.description }}
        </div>
      </q-card-section>

      <q-separator v-if="mode !== 'approved' && mode !== 'rejected'" />

      <!-- Ações -->
      <q-card-actions
        v-if="mode !== 'approved' && mode !== 'rejected'"
        align="right"
        class="q-gutter-md"
      >
        <span class="approve" @click="$emit('approve', c.id)">
          {{ labelApprove }}
        </span>
        <span class="reject" @click="$emit('reject', c.id)">
          {{ labelReject }}
        </span>
      </q-card-actions>
    </q-card>
  </div>

  <div v-else class="text-center text-grey q-mt-xl">Nenhum conteúdo encontrado.</div>
</template>

<script setup>
defineProps({
  contents: { type: Array, default: () => [] },
  mode: { type: String, default: 'pending' },
  labelApprove: { type: String, default: 'Aprovar' },
  labelReject: { type: String, default: 'Rejeitar' },
})

/** Converte "motivo | detalhes" em { reason, details } */
const parseReason = (str) => {
  if (!str) return { reason: '—', details: '' }
  const [reason, ...rest] = String(str).split('|')
  return { reason: reason?.trim() || '—', details: rest.join('|').trim() }
}

/** Normaliza a lista de denúncias vinda do back */
const getReports = (c) => {
  if (Array.isArray(c?.reports) && c.reports.length) {
    return c.reports.map((r) => ({
      reporterEmail: r.reporterEmail,
      reporterName: r.reporterName, // caso o back envie no futuro
      createdAt: r.createdAt,
      parsed: parseReason(r.reason),
    }))
  }
  // fallback: quando só vem campos agregados
  if (c?.reporter || c?.reportReason) {
    return [
      {
        reporterEmail: c.reporter,
        createdAt: c.reportedAt,
        parsed: parseReason(c.reportReason),
      },
    ]
  }
  return []
}

/** Formata data legível */
const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return isNaN(d)
    ? '—'
    : d.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
}

/** Verifica se o conteúdo tem denúncia */
const isReported = (c) => {
  const hasArray = Array.isArray(c?.reports) && c.reports.length > 0
  const hasCount = typeof c?.reportCount === 'number' && c.reportCount > 0
  const hasStatus = String(c?.status || '').toLowerCase() === 'denunciado'
  return hasArray || hasCount || hasStatus
}

/** Cor para o chip de status */
const statusColor = (status) => {
  const s = String(status || '').toLowerCase()
  if (s === 'exclusãopendente' || s === 'exclusao pendente' || s === 'exclusaopendente')
    return 'orange'
  if (s === 'denunciado') return 'red'
  if (s === 'aprovado' || s === 'mantido') return 'green'
  if (s === 'removido' || s === 'rejeitado') return 'negative'
  return 'grey'
}
</script>

<style scoped>
.cards-container {
  display: flex;
  flex-direction: column;
  /* mais espaço entre os cards */
  gap: 28px;
  width: 100%;
  max-width: none;
}

/* fallback extra: garante espaço mesmo se o gap for ignorado por algum estilo externo */
.moderation-card {
  border-radius: 10px;
  overflow: visible; /* mantemos visível por causa do botão flutuante */
  position: relative;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  width: 100%;
  margin-bottom: 14px; /* <- espaçamento adicional entre cards */
  z-index: 1; /* stacking context para hover abaixo */
}
.moderation-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
  z-index: 2; /* quando crescer/elevar, fica acima dos vizinhos */
}

/* Botão visualizar */
.btn-visualizar {
  position: absolute;
  top: -18px;
  left: 12px;
  border: 1px solid #2196f3;
  border-radius: 6px;
  z-index: 10;
  background: white;
}

/* Ações */
.approve,
.reject {
  cursor: pointer;
  font-weight: bold;
  transition: 0.2s;
}
.approve {
  color: #2e7d32;
}
.approve:hover {
  text-decoration: underline;
}
.reject {
  color: #c62828;
}
.reject:hover {
  text-decoration: underline;
}

/* 📦 Caixa de denúncias (neutra, sem amarelo) */
.reports-box {
  border: 1px solid #e5e7eb; /* cinza claro */
  background: #fafafa; /* fundo neutro */
  border-radius: 10px;
  padding: 10px 12px;
}

.py-6 {
  padding-top: 6px;
  padding-bottom: 6px;
}

/* Truncar a descrição em 5 linhas */
.desc-truncate {
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 768px) {
  .cards-container {
    gap: 28px;
  }
  .moderation-card {
    font-size: 0.95rem;
    border-radius: 8px;
    margin-bottom: 16px;
  }
  .btn-visualizar {
    top: -16px;
    left: 8px;
    font-size: 0.8rem;
  }
  .q-card-section {
    padding: 12px;
  }
}
</style>
