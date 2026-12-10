// ============================================================================
// 1. ENTIDADES BASE (Altere aqui e todo o app reflete automaticamente)
// ============================================================================

export const DEMO_MENTOR = {
  id: "mentor-lucas-001",
  userId: "mentor-lucas-001",
  name: "Lucas Montanheiro",
  email: "lucas.montanheiro@uberhub.com.br",
  minibio:
    "Mentor sênior da rede UberHub. Especialista em arquitetura de software, escalabilidade de startups, governança tecnológica e validação de modelos B2B.",
  areas: [
    "Negócios & Startups",
    "Desenvolvimento Web",
    "Produto & UX/UI",
    "Governança & Compliance",
  ],
  schedulingLink: "https://calendly.com/lucas-montanheiro-uberhub/mentoria",
  status: "APPROVED",
};

export const DEMO_MENTEE = {
  uid: "6b0a29e708c1fd7fb72a1dfd",
  id: "6b0a29e708c1fd7fb72a1dfd",
  name: "Gabriel da Mota Rodrigues",
  displayName: "Gabriel da Mota Rodrigues",
  email: "gabriel.mrodrigues@estudante.iftm.edu.br",
  startupName: "IntegraTech Compliance",
  startupStage: "Tração / B2B",
  specialty: "Compliance e Integridade Corporativa",
  role: "MENTEE",
};

// ============================================================================
// 2. DADOS DERIVADOS (Referenciam as entidades acima automaticamente)
// ============================================================================

// Mantemos DEMO_USER e DEMO_MENTOR_PROFILE apontando para as entidades base
// para que AuthContext, api.js e AccountScreen não quebrem e fiquem 100% sincronizados
export const DEMO_USER = DEMO_MENTEE;
export const DEMO_MENTOR_PROFILE = DEMO_MENTOR;

export const DEMO_TAGS = [
  { id: "1", name: "Governança & Compliance" },
  { id: "2", name: "Integridade & LGPD" },
  { id: "3", name: "Negócios & Startups" },
  { id: "4", name: "Desenvolvimento Web" },
  { id: "5", name: "Produto & UX/UI" },
  { id: "6", name: "Dados & IA" },
  { id: "7", name: "Captação & Pitch" },
];

export const INITIAL_MENTORSHIPS = [
  {
    id: "ment-ubh-001",
    voucherCode: "UBH-COMP-2026-01",
    status: "CONCLUIDA",
    mentorName: DEMO_MENTOR.name,
    menteeName: `${DEMO_MENTEE.name} (${DEMO_MENTEE.startupName})`,
    startupName: DEMO_MENTEE.startupName,
    startupStage: DEMO_MENTEE.startupStage,
    areas: ["Governança & Compliance", "Integridade & LGPD"],
    challengeDescription:
      "Estruturação da matriz de riscos de integridade e adequação à Lei Anticorrupção (Lei 12.846/2013) para contratos B2B com grandes empresas do Triângulo Mineiro.",
    scheduledAt: "2026-12-03T14:00:00.000Z",
    meetingLink: "https://meet.google.com/ubh-integratech-01",
    feedback: {
      rating: 5,
      mentorNotes:
        "Mapeamos os 4 pilares do programa de integridade e definimos o fluxo de due diligence automatizada de fornecedores. Próximo passo: validar checklist com cliente piloto.",
      menteeCompleted: true,
    },
    createdAt: "2026-12-01T10:15:00.000Z",
  },
  {
    id: "ment-ubh-002",
    voucherCode: "UBH-COMP-2026-08",
    status: "AGENDADA",
    mentorName: DEMO_MENTOR.name,
    menteeName: `${DEMO_MENTEE.name} (${DEMO_MENTEE.startupName})`,
    startupName: DEMO_MENTEE.startupName,
    startupStage: DEMO_MENTEE.startupStage,
    areas: ["Negócios & Startups", "Produto & UX/UI"],
    challengeDescription:
      "Definição da arquitetura do canal de denúncias anônimo com criptografia ponta a ponta e modelo de precificação SaaS para médias empresas.",
    scheduledAt: "2026-12-11T19:30:00.000Z",
    meetingLink: DEMO_MENTOR.schedulingLink,
    feedback: null,
    createdAt: "2026-12-07T16:40:00.000Z",
  },
  {
    id: "ment-ubh-003",
    voucherCode: "UBH-COMP-2026-14",
    status: "PENDENTE",
    mentorName: DEMO_MENTOR.name,
    menteeName: `${DEMO_MENTEE.name} (${DEMO_MENTEE.startupName})`,
    startupName: DEMO_MENTEE.startupName,
    startupStage: DEMO_MENTEE.startupStage,
    areas: ["Captação & Pitch", "Governança & Compliance"],
    challengeDescription:
      "Preparação do pitch deck para rodada seed destacando métricas de conformidade regulatória e governança corporativa como diferencial competitivo.",
    scheduledAt: null,
    meetingLink: null,
    feedback: null,
    createdAt: "2026-12-09T21:10:00.000Z",
  },
];

// Usado quando você clicar em "+ Nova Mentoria" durante a apresentação
export const DEMO_NEW_MATCH_TEMPLATE = {
  mentorName: DEMO_MENTOR.name,
  menteeName: `${DEMO_MENTEE.name} (${DEMO_MENTEE.startupName})`,
  startupName: DEMO_MENTEE.startupName,
  startupStage: DEMO_MENTEE.startupStage,
  defaultMeetingLink: DEMO_MENTOR.schedulingLink,
};

export const DEMO_MENTORS_CATALOG = [
  {
    name: "Lucas Montanheiro",
    specialties: ["Governança & Compliance", "Integridade & LGPD", "Negócios & Startups"],
    score: 0.99,
    defaultChallenge:
      "Estruturação de governança corporativa, matriz de riscos e conformidade regulatória.",
  },
  {
    name: "Mariana Ferreira (UberHub)",
    specialties: ["Produto & UX/UI", "Desenvolvimento Web"],
    score: 0.96,
    defaultChallenge:
      "Refinamento da jornada de onboarding B2B e usabilidade do painel de auditoria.",
  },
  {
    name: "Rafael Costa (Investidor Anjo)",
    specialties: ["Captação & Pitch", "Negócios & Startups"],
    score: 0.95,
    defaultChallenge:
      "Estruturação de pitch deck, métricas de tração (ARR/CAC) e rodada Seed.",
  },
  {
    name: "Dra. Camila Nogueira",
    specialties: ["Dados & IA", "Integridade & LGPD"],
    score: 0.97,
    defaultChallenge:
      "Automação de due diligence de fornecedores com IA e governança de dados.",
  },
];