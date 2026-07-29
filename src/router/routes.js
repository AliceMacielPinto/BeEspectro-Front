const routes = [
  {
    path: '/',
    component: () => import('layouts/MainLayout.vue'),
    children: [
      //  { path: '', component: () => import('pages/IndexPage.vue') },
      { path: '', redirect: '/login' },
      {
        path: '/home',
        component: () => import('pages/HomePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/cadastro',
        component: () => import('pages/CadastroPage.vue'),
      },
      {
        path: '/login',
        component: () => import('pages/LoginPage.vue'),
      },
      {
        path: '/forgotPassword',
        component: () => import('pages/ForgotPasswordPage.vue'),
      },
      {
        path: '/verifyCode',
        component: () => import('pages/VerifyCode.vue'),
      },
      {
        path: '/meuPerfil',
        component: () => import('pages/MeuPerfilPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/dados',
        component: () => import('pages/MeusDadosPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/meuCirculo',
        component: () => import('pages/MeuCirculoPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/blog',
        component: () => import('pages/BlogPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pesquisas',
        component: () => import('src/pages/Search/SearchListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novaPesquisa',
        component: () => import('src/pages/Search/NewSearchPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pesquisa/:id',
        component: () => import('src/pages/Search/SearchPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarPesquisa/:id',
        component: () => import('src/pages/Search/UpdateSearch.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/meuPerfil',
        component: () => import('pages/MeuPerfilPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/dados',
        component: () => import('pages/MeusDadosPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/meuCirculo',
        component: () => import('pages/MeuCirculoPage.vue'),
        meta: { requiresAuth: true },
      },

      {
        path: '/2fa',
        component: () => import('src/pages/TwoFactorAuth.vue'),
      },
      {
        path: '/eventos',
        component: () => import('src/pages/Events/EventsListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoEvento',
        component: () => import('src/pages/Events/NewEventPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/evento/:id',
        component: () => import('src/pages/Events/EventPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarEvento/:id',
        component: () => import('src/pages/Events/UpdateEvent.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/informativos',
        component: () => import('src/pages/Informative/InformativeListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoInformativo',
        component: () => import('src/pages/Informative/NewInformativePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/informativo/:id',
        component: () => import('src/pages/Informative/InformativePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarInformativo/:id',
        component: () => import('src/pages/Informative/UpdateInformative.vue'),
        meta: { requiresAuth: true },
      },
      // Notícias (usuário)
      {
        path: '/noticias',
        component: () => import('pages/Notices/NoticiasPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/noticias/nova',
        component: () => import('pages/Notices/NoticiasForm.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/noticias/editar/:id',
        component: () => import('pages/Notices/NoticiasForm.vue'),
        meta: { requiresAuth: true },
      },

      // Moderação de notícias (admin)
      /*   {
        path: '/noticias/moderar',
        component: () => import('pages/Notices/NoticiasModeracao.vue'),
        meta: { requiresAuth: true },
      },*/
      {
        path: '/tratamentos',
        component: () => import('src/pages/Treatments/TreatmentsListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoTratamento',
        component: () => import('src/pages/Treatments/NewTreatmentsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/tratamento/:id',
        component: () => import('src/pages/Treatments/TreatmentsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarTratamento/:id',
        component: () => import('src/pages/Treatments/UpdateTreatments.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/calendario',
        component: () => import('pages/Calendar/CalendarPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/eventoCalendario',
        component: () => import('../components/EventCalendarPage.vue'),
        meta: { requiresAuth: true },
      },
      // IA (boas-vindas)
      {
        path: '/assistente',
        component: () => import('src/pages/IA/IAHomePage.vue'),
        meta: { requiresAuth: true },
      },
      // Rotinas
      {
        path: '/rotinas',
        component: () => import('src/pages/Routine/RoutineSuggestionsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/rotinas/lista',
        component: () => import('src/pages/Routine/RoutinesListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novaRotina',
        component: () => import('src/pages/Routine/NewRoutinePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/rotina/:id',
        component: () => import('src/pages/Routine/RoutinesPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/editarRotina/:id',
        component: () => import('src/pages/Routine/UpdateRoutine.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/rotinas/sugestao/:categoria',
        component: () => import('src/pages/Routine/RoutineSuggestionDetail.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/lembretes',
        component: () => import('src/pages/Reminders/RemindersListPage.vue'),
      },
      {
        path: '/novoLembrete',
        component: () => import('src/pages/Reminders/NewRemindersPage.vue'),
      },
      {
        path: '/agendarConsulta',
        component: () => import('src/pages/Schendule/ScheduleAppointmentHome.vue'),
      },
      {
        path: '/consulta/:especialidade',
        component: () => import('src/pages/Schendule/ScheduleDoctors.vue'),
        props: (route) => ({ especialidade: route.params.especialidade }),
      },
      {
        path: '/agendar/:MedicoId',
        component: () => import('src/pages/Schendule/ScheduleAppointmentFinal.vue'),
        props: (route) => ({
          medicoId: Number(route.params.MedicoId), // aqui convertemos para Number
        }),
      },
      {
        path: '/solicitarCadastro',
        component: () => import('src/pages/Doctors/NewDoctorPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/professionals',
        component: () => import('pages/ReviewsProfessional/ProfissionaisPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/professionals/:specialty',
        component: () => import('pages/ReviewsProfessional/ProfessionalsBySpecialty.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/historicoDeSaude',
        component: () => import('pages/HealthStory/HealthStoryHomePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/exames',
        component: () => import('pages/HealthStory/ExamsListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoExame',
        component: () => import('pages/HealthStory/NewExamPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/exame/:id',
        component: () => import('pages/HealthStory/ExamPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/consultas',
        component: () => import('pages/HealthStory/ScheduleListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/atualizarConsulta/:id',
        component: () => import('src/pages/HealthStory/ScheduleUpdatePage.vue'),
        props: true,
      },
      {
        path: '/health-history/pending-treatments',
        component: () => import('src/pages/HealthStory/PendingTreatmentsPage.vue'),
      },
      {
        path: '/health-history/pending-therapies',
        component: () => import('src/pages/HealthStory/PendingTherapiesPage.vue'),
      },
      {
        path: '/health-history/therapies',
        component: () => import('src/pages/HealthStory/TherapiesPage.vue'),
      },
      {
        path: '/health-history/treatments',
        component: () => import('src/pages/HealthStory/TreatmentsPage.vue'),
      },
      {
        path: '/health-history/new-therapy',
        component: () => import('src/pages/HealthStory/NewTherapyPage.vue'),
      },
      {
        path: '/health-history/new-treatment',
        component: () => import('src/pages/HealthStory/NewTreatmentPage.vue'),
      },
      {
        path: '/health-history/edit-treatment/:id',
        component: () => import('src/pages/HealthStory/EditTreatmentPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/health-history/edit-therapy/:id',
        component: () => import('src/pages/HealthStory/EditTherapyPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/medicamentos',
        component: () => import('pages/HealthStory/MedicinesListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novoMedicamento',
        component: () => import('pages/HealthStory/NewMedicinePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/prescreverMedicamento',
        component: () => import('pages/HealthStory/MedicineByDoctorPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/anotacoes',
        component: () => import('pages/HealthStory/NotesListPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/anotacoes/criar',
        component: () => import('pages/HealthStory/NotePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/anotacoes/editar/:noteId',
        component: () => import('pages/HealthStory/NotePage.vue'),
        meta: { requiresAuth: true },
        props: true, // importante para que o noteId seja passado como prop
      },
      {
        path: '/emocoes',
        component: () => import('pages/EmotionRegulation/ListEmotionsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/novaEmocao',
        component: () => import('pages/EmotionRegulation/NewEmotionPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/estrategiasEmocionais',
        component: () => import('pages/EmotionRegulation/EmotionalStrategyHome.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/welcome',
        component: () => import('pages/Welcome/WelcomePage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/welcome/form',
        component: () => import('pages/Welcome/WelcomeFormPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/welcome/form/:id',
        component: () => import('pages/Welcome/WelcomeFormPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/welcome/detail/:id',
        component: () => import('pages/Welcome/WelcomeDetailPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/activities',
        component: () => import('pages/Activities/ActivitiesPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/activities/form',
        component: () => import('pages/Activities/ActivityForm.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/activities/form/:id',
        component: () => import('pages/Activities/ActivityForm.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/activities/details/:id',
        component: () => import('pages/Activities/ActivityDetails.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/education',
        name: 'education',
        component: () => import('src/pages/Education/EducationPage.vue'), // mantém como visão geral (opcional)
      },
      {
        path: '/education/library',
        name: 'education-library',
        component: () => import('src/pages/Education/EducationLibrary.vue'),
      },
      {
        path: '/education/courses',
        name: 'education-courses',
        component: () => import('src/pages/Education/EducationCourses.vue'),
      },
      {
        path: '/education/events',
        name: 'education-events',
        component: () => import('src/pages/Education/EducationEvents.vue'),
      },
      {
        path: '/education/certificates',
        name: 'education-certificates',
        component: () => import('src/pages/Education/EducationCertificates.vue'),
      },
      {
        path: '/education/register',
        name: 'education-register',
        component: () => import('src/pages/Education/EducationRegister.vue'),
      },
      {
        path: '/education/moderation',
        redirect: '/moderation',
        meta: { requiresAuth: true },
      },
      {
        path: '/education/menu',
        name: 'education-menu',
        component: () => import('src/pages/Education/EducationMenu.vue'),
      },
      {
        path: '/manual',
        name: 'manualUsuario',
        component: () => import('src/pages/ManualUsuario.vue'),
      },
      {
        path: '/mapa',
        name: 'mapaPage',
        component: () => import('src/pages/MapaPage.vue'),
      },
      {
        path: '/pre-diagnostico',
        name: 'pre-intro',
        component: () => import('pages/PreDiagnosis/PreDiagnosisIntro.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pre-diagnostico/consent',
        name: 'pre-consent',
        component: () => import('pages/PreDiagnosis/PreDiagnosisConsent.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pre-diagnostico/perguntas',
        name: 'pre-questions',
        component: () => import('pages/PreDiagnosis/PreDiagnosisQuestion.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pre-diagnostico/resultado/:id',
        name: 'pre-result',
        component: () => import('pages/PreDiagnosis/PreDiagnosisResult.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/pre-diagnostico/historico',
        name: 'pre-history',
        component: () => import('pages/PreDiagnosis/PreDiagnosisHistory.vue'),
        meta: { requiresAuth: true },
      },
      // 🔹 Listagem das histórias de emoções
      {
        path: 'emotion-stories',
        name: 'EmotionStoriesPage',
        component: () => import('pages/Stories/EmotionStoriesPage.vue'),
      },

      // 🔹 Criação e edição de história
      {
        path: 'emotion-story-create',
        name: 'EmotionStoryCreatePage',
        component: () => import('pages/Stories/EmotionStoryFormPage.vue'),
      },

      // 🔹 Visualização / execução da história interativa
      {
        path: 'emotion-story-play/:id',
        name: 'EmotionStoryPlayPage',
        component: () => import('pages/Stories/EmotionStoryPlayPage.vue'),
        props: true,
      },

      // 🔹 (opcional) Página de detalhes / visualização para pais ou profissionais
      /*  {
        path: 'emotion-story-details/:id',
        name: 'EmotionStoryDetailsPage',
        component: () => import('pages/Stories/EmotionStoryDetailsPage.vue'),
        props: true,
      },*/
      // MODO DE COMUNICAÇÃO ALTERNATIVA
      {
        path: '/communication',
        name: 'communication-home',
        component: () => import('pages/Communication/CommunicationHomePage.vue'),
      },
      {
        path: '/communication/categories',
        name: 'communication-categories',
        component: () => import('pages/Communication/CategoryListPage.vue'),
      },
      {
        path: '/communication/pictograms/:categoryId?',
        name: 'communication-pictograms',
        component: () => import('pages/Communication/PictogramListPage.vue'),
      },
      {
        path: '/communication/phrase-builder',
        name: 'communication-phrase-builder',
        component: () => import('pages/Communication/PhraseBuilderPage.vue'),
      },
      {
        path: '/communication/favorites',
        name: 'communication-favorites',
        component: () => import('pages/Communication/FavoritesPage.vue'),
      },
      {
        path: '/communication/chat',
        name: 'communication-chat',
        component: () => import('pages/Communication/ChatPage.vue'),
      },
      {
        path: '/assistente-virtual',
        component: () => import('pages/AssistenteVirtualPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/forum',
        name: 'forum-menu',
        component: () => import('pages/Forum/ForumsMenu.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/forum/menu',
        redirect: { name: 'forum-menu' },
      },
      {
        path: '/forum/:categoryId(\\d+)/threads',
        name: 'forum-threads',
        component: () => import('pages/Forum/ThreadsListPage.vue'),
        props: (route) => ({ categoryId: Number(route.params.categoryId) }),
        meta: { requiresAuth: true },
      },
      {
        path: '/forum/thread/:threadId(\\d+)',
        name: 'forum-thread',
        component: () => import('pages/Forum/ThreadPage.vue'),
        props: (route) => ({ threadId: Number(route.params.threadId) }),
        meta: { requiresAuth: true },
      },
      {
        path: '/diario',
        name: 'diarioInterativo',
        component: () => import('src/pages/Daily/DailyPage.vue'),
      },
      {
        path: '/novaMeta',
        name: 'criarMeta',
        component: () => import('src/pages/Daily/NewGoal.vue'),
      },
      {
        path: '/moderation',
        component: () => import('src/pages/ModerationPage.vue'),
        meta: { requiresAuth: true, requiresAdmin: true },
      },
      {
        path: '/sos/profile',
        component: () => import('src/pages/Sos/SosProfile.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/sos/contacts',
        component: () => import('src/pages/Sos/SosContacts.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: '/sos/history',
        component: () => import('src/pages/Sos/SosHistory.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue'),
  },
]

export default routes
