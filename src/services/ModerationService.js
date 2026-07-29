import BeEspectroService from 'src/services/BeEspectroService' // notícias
import EducationService from 'src/services/EducationService' // educação
import { ForumService } from 'src/services/ForumService' // fórum

/* ---------------- base normalizers ---------------- */
const baseNormalizeEducation = (c) => ({
  id: c.id,
  type: 'education',
  title: c.title,
  description: c.description,
  author: c.author,
  contentType: c.contentType,
  fileType: c.fileType,
  url: c.url,
  filePath: c.filePath,
  imageFile: c.imageFile,
  status: c.status,
  approvedAt: c.approvedAt,
  approvedBy: c.approvedBy,
  moderatedAt: c.moderatedAt,
  moderator: c.moderator,
  rejectionReason: c.rejectionReason,
})

const baseNormalizeNotice = (n) => ({
  id: n.id,
  type: 'blog',
  title: n.titulo,
  description: n.descricao,
  author: n.autor,
  contentType: 'Notícia',
  fileType: n.imagemUrl ? 'Imagem' : 'Link',
  url: n.link || null,
  filePath: null,
  imageFile: n.imagemUrl || null,
  status: 'Pendente',
  approvedAt: null,
  approvedBy: null,
  moderatedAt: n.data,
  moderator: null,
  rejectionReason: null,
})

/* -------------- denunciados normalizers -------------- */
const normalizeReportedEducation = (c) => ({
  ...baseNormalizeEducation(c),
  status: 'Denunciado',
  reportReason: c.reportReason || c.reason || null,
  reportDetails: c.reportDetails || c.details || null,
  reporter: c.reporter || c.reportedBy || c.createdBy || null,
  reportCount: c.reportCount ?? c.reports ?? c.count ?? 1,
  reportedAt: c.reportedAt || c.createdAt || c.date || null,
})

const normalizeReportedNotice = (n) => ({
  ...baseNormalizeNotice(n),
  status: 'Denunciado',
  reportReason: n.reportReason || n.motivo || null,
  reportDetails: n.reportDetails || n.detalhes || null,
  reporter: n.reporter || n.denunciadoPor || n.autor || null,
  reportCount: n.reportCount ?? n.reports ?? n.qtd ?? 1,
  reportedAt: n.reportedAt || n.dataDenuncia || n.data || null,
})

/* Fórum: posts denunciados */
const normalizeReportedForum = (p) => {
  const pick = (a, b, d = null) => a ?? b ?? d

  const reportsList = (p.reports || p.Reports || []).map((r) => ({
    id: r.id ?? r.Id,
    reporterEmail: r.reporterEmail ?? r.ReporterEmail,
    reason: r.reason ?? r.Reason,
    createdAt: r.createdAt ?? r.CreatedAt,
  }))

  const latest = reportsList[0] || null

  let reasonStr = pick(p.reportReason, p.ReportReason, latest?.reason || '')
  let detailsStr = pick(p.reportDetails, p.ReportDetails, '')
  if (!detailsStr && reasonStr && reasonStr.includes('|')) {
    const parts = String(reasonStr).split('|')
    reasonStr = (parts.shift() || '').trim()
    detailsStr = parts.join('|').trim()
  }

  return {
    id: pick(p.id, p.Id),
    type: 'forum',
    title: pick(p.threadTitle, p.ThreadTitle) || 'Post do Fórum',
    description: pick(p.content, p.Content, ''),
    author: pick(p.authorName, p.AuthorName, pick(p.authorEmail, p.AuthorEmail, 'Usuário')),
    contentType: 'Post do Fórum',
    fileType:
      (p.attachments && p.attachments.length) || (p.Attachments && p.Attachments.length)
        ? 'Anexos'
        : 'Texto',
    status: 'Denunciado',
    threadId: pick(p.threadId, p.ThreadId),
    threadTitle: pick(p.threadTitle, p.ThreadTitle),
    reports: reportsList,
    reportCount: pick(p.reportCount, p.ReportCount, reportsList.length || 1),
    reportedAt: pick(p.reportedAt, p.ReportedAt, latest?.createdAt || null),
    reporter: pick(p.reporter, p.Reporter, latest?.reporterEmail || ''),
    reportReason: reasonStr || null,
    reportDetails: detailsStr || null,
    approvedAt: null,
    approvedBy: null,
    moderatedAt: pick(p.reportedAt, p.ReportedAt, latest?.createdAt || null),
    moderator: null,
    rejectionReason: null,
  }
}

/* Fórum: normalizers de histórico (kept/removidos) */
const normalizeForumRemoved = (x) => ({
  id: x.id ?? x.Id,
  type: 'forum',
  title: x.title ?? x.ThreadTitle ?? 'Post do Fórum',
  description: x.description ?? x.Content ?? '',
  author: x.author ?? x.AuthorEmail ?? '',
  contentType: 'Post do Fórum',
  status: 'Removido',
  threadId: x.threadId ?? x.ThreadId,
  threadTitle: x.threadTitle ?? x.ThreadTitle,
  moderatedAt: x.moderatedAt ?? x.ModeratedAt,
  moderator: x.moderator ?? x.Moderator,
  rejectionReason: x.rejectionReason ?? x.RejectionReason ?? x.note ?? x.Note ?? '',
  reportsCount: x.reportsCount ?? x.ReportsCount ?? 0,
})

const normalizeForumKept = (x) => ({
  id: x.id ?? x.Id,
  type: 'forum',
  title: x.title ?? x.ThreadTitle ?? 'Post do Fórum',
  description: x.description ?? x.Content ?? '',
  author: x.author ?? x.AuthorEmail ?? '',
  contentType: 'Post do Fórum',
  status: 'Aprovado',
  threadId: x.threadId ?? x.ThreadId,
  threadTitle: x.threadTitle ?? x.ThreadTitle,
  approvedAt: x.approvedAt ?? x.ApprovedAt,
  approvedBy: x.approvedBy ?? x.ApprovedBy,
  reportsCount: x.reportsCount ?? x.ReportsCount ?? 0,
})

/* ---------------- helpers ---------------- */
async function safeCall(fn, ...args) {
  if (typeof fn !== 'function') return { ok: false, data: [] }
  try {
    const resp = await fn(...args)
    if (resp && 'data' in resp) return { ok: true, data: resp.data }
    return { ok: true, data: resp }
  } catch (err) {
    // 🔎 Diagnóstico mais claro
    const url = err?.config?.url || '(url desconhecida)'
    const status = err?.response?.status
    const detail = err?.response?.data || err?.message
    console.warn('[ModerationService] Falha em', url, 'status:', status, 'detalhe:', detail)
    return { ok: false, data: [] }
  }
}

/* ---------------- listas ---------------- */
const list = {
  // PENDENTES (enriquece com dados de denúncia)
  async pending({ type }) {
    let resps = []

    // pendentes (blog)
    if (!type || type === 'blog') {
      const r = await safeCall(BeEspectroService.GetPendentNotices)
      resps.push(...(r.data || []).map(baseNormalizeNotice))
    }

    // pendentes (education) + exclusão pendente
    if (!type || type === 'education') {
      const [pend, del] = await Promise.all([
        safeCall(EducationService.GetPendingEducations),
        safeCall(EducationService.GetDeletionPendingEducations),
      ])
      resps.push(
        ...(pend.data || []).filter((x) => x.status === 'Pendente').map(baseNormalizeEducation),
      )
      ;(del.data || []).forEach((x) => {
        const nx = baseNormalizeEducation(x)
        nx.status = 'ExclusãoPendente'
        resps.push(nx)
      })
    }

    // denunciados (blog, education, fórum) para mesclar
    const reported = []

    if (!type || type === 'blog') {
      const r = await safeCall(BeEspectroService.GetReportedNotices)
      reported.push(...(r.data || []).map(normalizeReportedNotice))
    }
    if (!type || type === 'education') {
      const r = await safeCall(EducationService.GetReportedEducations)
      reported.push(...(r.data || []).map(normalizeReportedEducation))
    }
    if (!type || type === 'forum') {
      const r = await safeCall(ForumService.getReportedPosts)
      reported.push(...(r.data || []).map(normalizeReportedForum))
    }

    // índice por tipo:id e merge
    const idx = new Map(reported.map((x) => [`${x.type}:${x.id}`, x]))
    resps = resps.map((item) => {
      const key = `${item.type}:${item.id}`
      const rep = idx.get(key)
      if (!rep) return item
      return {
        ...item,
        status: item.status === 'ExclusãoPendente' ? item.status : 'Denunciado',
        reportCount: rep.reportCount,
        reports: rep.reports,
        reportedAt: rep.reportedAt,
        reporter: rep.reporter,
        reportReason: rep.reportReason,
        reportDetails: rep.reportDetails,
        threadId: rep.threadId ?? item.threadId,
        threadTitle: rep.threadTitle ?? item.threadTitle,
      }
    })

    return resps
  },

  // Aprovados (Educação + Fórum mantidos)
  async approved({ type }) {
    const out = []
    if (!type || type === 'education') {
      const r = await safeCall(EducationService.GetApprovedEducations)
      out.push(...(r.data || []).map(baseNormalizeEducation))
    }
    if (!type || type === 'forum') {
      const r = await safeCall(ForumService.getKeptByModeration)
      out.push(...(r.data || []).map(normalizeForumKept))
    }
    // blog não tem workflow de aprovação no back atual
    return out
  },

  // Rejeitados (Educação)
  async rejected({ type }) {
    if (type === 'blog') return []
    const r = await safeCall(EducationService.GetRejectedEducations)
    return (r.data || []).map(baseNormalizeEducation)
  },

  // Denunciados (inclui Fórum)
  async reported({ type }) {
    const resps = []

    if (!type || type === 'blog') {
      const r = await safeCall(BeEspectroService.GetReportedNotices)
      resps.push(...(r.data || []).map(normalizeReportedNotice))
    }

    if (!type || type === 'education') {
      const r = await safeCall(EducationService.GetReportedEducations)
      resps.push(...(r.data || []).map(normalizeReportedEducation))
    }

    if (!type || type === 'forum') {
      const r = await safeCall(ForumService.getReportedPosts)
      resps.push(...(r.data || []).map(normalizeReportedForum))
    }

    return resps
  },

  // Exclusões (histórico de removidos por moderação — Fórum)
  async deleted({ type }) {
    const out = []
    if (!type || type === 'forum') {
      const r = await safeCall(ForumService.getRemovedByModeration)
      out.push(...(r.data || []).map(normalizeForumRemoved))
    }
    // Education “ExclusãoPendente” já vem de pending() e é filtrado na página
    return out
  },
}

/* ---------------- ações ---------------- */
const actions = {
  async approve(item, moderatorEmail) {
    if (item.type === 'blog') return BeEspectroService.ApproveNotice(item.id, moderatorEmail)
    return EducationService.ApproveEducation(item.id, moderatorEmail)
  },

  async reject(item, reason, moderatorEmail) {
    if (item.type === 'blog')
      return BeEspectroService.RejectNotice(item.id, reason || 'Sem motivo informado')
    return EducationService.RejectEducation(item.id, { moderator: moderatorEmail, reason })
  },

  async confirmDeletion(item) {
    return EducationService.DeleteEducation(item.id)
  },

  // Resolver denúncia (remove|keep)
  async resolveReport(item, decision, moderatorEmail, note) {
    if (item.type === 'blog' && typeof BeEspectroService.ResolveNoticeReport === 'function') {
      return BeEspectroService.ResolveNoticeReport(item.id, {
        decision,
        moderator: moderatorEmail,
        note,
      })
    }
    if (
      item.type === 'education' &&
      typeof EducationService.ResolveEducationReport === 'function'
    ) {
      return EducationService.ResolveEducationReport(item.id, {
        decision,
        moderator: moderatorEmail,
        note,
      })
    }
    if (item.type === 'forum' && typeof ForumService.resolveReport === 'function') {
      return ForumService.resolveReport(item.id, { decision, moderator: moderatorEmail, note })
    }
    return Promise.resolve({ ok: false })
  },
}

export default { list, actions }
