// Modo MOCK (EXPO_PUBLIC_DATA_MODE=mock, padrão): dados em memória, 100% offline.
import {
  INITIAL_MENTORSHIPS,
  DEMO_MENTOR,
  DEMO_MENTEE,
  DEMO_MENTORS_CATALOG,
} from "../mocks/demoData";

// Mapeia os status do demoData para os status exatos que a UI espera ("matched", "scheduled", "completed")
const STATUS_MAP = {
  PENDENTE: "matched",
  AGENDADA: "scheduled",
  CONCLUIDA: "completed",
};

// Mantém o estado em memória durante a apresentação (Fonte Única da Verdade)
let mockList = INITIAL_MENTORSHIPS.map((m, index) => ({
  id: m.id,
  menteeId: `${DEMO_MENTEE.name} (${DEMO_MENTEE.startupName})`,
  mentorId: DEMO_MENTOR.name,
  voucherId: m.voucherCode,
  status: STATUS_MAP[m.status] || "matched",
  matchingScore: index === 0 ? 0.99 : index === 1 ? 0.96 : 0.94,
  startupName: m.startupName,
  startupStage: m.startupStage,
  challengeDescription: m.challengeDescription,
  preferences: {
    expertise: m.areas,
    sessionFormat: "ONLINE",
    preferredLanguage: "pt-BR",
  },
  scheduledSession: m.scheduledAt
    ? {
        scheduledAt: m.scheduledAt,
        duration: 60,
        format: "ONLINE",
        meetingLink: m.meetingLink || DEMO_MENTOR.schedulingLink,
        location: "",
        timezone: "America/Sao_Paulo",
      }
    : null,
  feedback: m.feedback || null,
}));

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

export const mentorshipService = {
  async listByMentor() {
    await delay(250);
    return { data: [...mockList] };
  },

  async create(payload) {
    await delay(500);
    const chosenAreas = payload.expertise || [
      "Governança & Compliance",
      "Integridade & LGPD",
    ];

    // Busca no catálogo o mentor que tem mais áreas em comum com o que foi selecionado
    const matchedMentor =
      DEMO_MENTORS_CATALOG.find((mentor) =>
        chosenAreas.some((area) => mentor.specialties.includes(area)),
      ) || DEMO_MENTORS_CATALOG[0];

    const nova = {
      id: `ment-ubh-${Math.random().toString(16).substring(2, 6)}`,
      menteeId: `${DEMO_MENTEE.name} (${DEMO_MENTEE.startupName})`,
      mentorId: matchedMentor.name,
      voucherId:
        payload.voucherId || `UBH-2026-${Math.floor(10 + Math.random() * 89)}`,
      status: "matched",
      matchingScore: matchedMentor.score,
      startupName: DEMO_MENTEE.startupName,
      startupStage: DEMO_MENTEE.startupStage,
      challengeDescription:
        payload.challengeDescription?.trim() || matchedMentor.defaultChallenge,
      preferences: {
        expertise: chosenAreas,
        sessionFormat: payload.sessionFormat || "ONLINE",
        preferredLanguage: "pt-BR",
      },
      scheduledSession: null,
      feedback: null,
    };

    mockList = [nova, ...mockList];
    return { data: nova };
  },
  async schedule(id, schedulePayload) {
    await delay(400);
    mockList = mockList.map((item) =>
      item.id === id
        ? {
            ...item,
            status: "scheduled", // Muda status para Agendada e libera o botão "Feedback"!
            scheduledSession: {
              duration: 60,
              format: "ONLINE",
              meetingLink: DEMO_MENTOR.schedulingLink,
              timezone: "America/Sao_Paulo",
              ...schedulePayload,
            },
          }
        : item,
    );
    return { data: { ok: true } };
  },

  async submitMentorFeedback(id, feedbackPayload) {
    await delay(400);
    mockList = mockList.map((item) =>
      item.id === id
        ? {
            ...item,
            status: feedbackPayload.sessionCompleted
              ? "completed"
              : "cancelled",
            feedback: {
              rating: feedbackPayload.rating || 5,
              mentorNotes:
                feedbackPayload.notes ||
                "Plano de ação de integridade validado com sucesso.",
              menteeCompleted: feedbackPayload.sessionCompleted,
            },
          }
        : item,
    );
    return { data: { ok: true } };
  },

  async completeSession(id) {
    await delay(300);
    mockList = mockList.map((item) =>
      item.id === id
        ? {
            ...item,
            status: "completed",
          }
        : item,
    );
    return { data: { ok: true } };
  },
};
