<template>
  <div v-if="contents.length > 0" class="cards-container">
    <q-card v-for="c in contents" :key="c.id" class="bg-grey-2 moderation-card">
      <!--
�
�
 Botão Visualizar -->
      <q-btn
        v-if="c.filePath || c.url || c.imageFile"
        dense
        flat
        class="q-px-sm btn-visualizar"
        @click="$emit('view', c)"
      >
        <span class="text-primary text-bold">VISUALIZAR</span>
        <q-icon name="search" color="primary" size="16px" class="q-ml-xs" />
      </q-btn>

      <q-card-section>
        <div class="text-subtitle1 text-primary text-bold">{{ c.title }}</div>

        <div class="text-caption text-grey q-mt-xs">{{ c.author }} • {{ c.contentType }}</div>

        <!--
�
�
 Data de aprovação -->
        <div v-if="mode === 'approved' && c.moderatedAt" class="text-caption text-positive q-mt-xs">
          ✅ Aprovado em:
          <strong>{{ formatDate(c.moderatedAt) }}</strong>
        </div>

        <!--
❌
 Data e motivo de rejeição -->
        <div
          v-else-if="mode === 'rejected' && c.moderatedAt"
          class="text-caption text-negative q-mt-xs"
        >
          ❌ Rejeitado em:
          <strong>{{ formatDate(c.moderatedAt) }}</strong>
          <br />
          Motivo:
          <strong>{{ c.rejectionReason }}</strong>
        </div>

        <div class="q-mt-sm text-grey text-justify">
          {{ c.description }}
        </div>
      </q-card-section>

      <!-- Ações -->
      <q-separator v-if="mode !== 'approved' && mode !== 'rejected'" />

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
  contents: Array,
  mode: { type: String, default: 'pending' },
  labelApprove: { type: String, default: 'Aprovar' },
  labelReject: { type: String, default: 'Rejeitar' },
})

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return isNaN(d)
    ? '-'
    : d.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
}
</script>

<style scoped>
/*
�
�
 Container de página cheia no desktop */
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  padding: 0 20px;
  box-sizing: border-box;
}

/*
�
�
 Card */
.moderation-card {
  border-radius: 10px;
  overflow: visible;
  position: relative;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  width: 100%;
}
.moderation-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

/*
�
�
 Botão VISUALIZAR */
.btn-visualizar {
  position: absolute;
  top: -18px;
  left: 12px;
  border: 1px solid #2196f3;
  border-radius: 6px;
  z-index: 10;
  background: white;
}

/*
✅
 Ações */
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

/*
�
�
 Responsividade */
@media (max-width: 768px) {
  .cards-container {
    padding: 0 10px;
    gap: 16px;
  }

  .moderation-card {
    font-size: 0.95rem;
    border-radius: 8px;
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
