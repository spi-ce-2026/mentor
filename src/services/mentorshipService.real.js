import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, DEV_LOGIN_ENABLED, DEV_MENTEE_TOKEN } from "@mentorias/auth";

// Chamadas reais ao uberhub-mentorship-service (via EXPO_PUBLIC_API_BASE_URL).
// Contrato: GET /mentorships/mentor, POST /mentorships, PUT /mentorships/{id}/schedule,
// POST /mentorships/{id}/feedback/mentor. Os ids vêm como número: aqui viram texto
// porque a tela usa item.id.slice() e keyExtractor.

const FEEDBACK_STORAGE_KEY = "mentorFeedbackLocal";

// O backend só guarda "sessionCompleted" no feedback do mentor; nota e comentário
// ficam salvos no aparelho para a tela continuar mostrando o card de feedback.
async function readLocalFeedback() {
  try {
    return JSON.parse((await AsyncStorage.getItem(FEEDBACK_STORAGE_KEY)) || "{}");
  } catch {
    return {};
  }
}

async function saveLocalFeedback(id, feedback) {
  const all = await readLocalFeedback();
  all[id] = feedback;
  await AsyncStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(all));
}

function normalize(item, localFeedback = {}) {
  const id = String(item.id);
  return {
    ...item,
    id,
    status: (item.status || "").toLowerCase(),
    feedback: localFeedback[id] || null,
  };
}

export const mentorshipService = {
  async listByMentor() {
    const response = await api.get("/mentorships/mentor");
    const localFeedback = await readLocalFeedback();
    const list = Array.isArray(response.data) ? response.data : [];
    return { ...response, data: list.map((item) => normalize(item, localFeedback)) };
  },

  // No backend só MENTEE cria mentoria. ⚠️ PROVISÓRIO: no login de dev a criação usa o
  // EXPO_PUBLIC_DEV_MENTEE_TOKEN; com login real (mentor) o backend responde 403.
  async create(payload) {
    const headers =
      DEV_LOGIN_ENABLED && DEV_MENTEE_TOKEN ? { Authorization: `Bearer ${DEV_MENTEE_TOKEN}` } : undefined;
    const response = await api.post(
      "/mentorships",
      {
        voucherId: payload.voucherId || undefined,
        preferences: {
          expertise: payload.expertise || [],
          availableTimes: payload.availableTimes || [],
          preferredLanguage: payload.preferredLanguage || "pt-BR",
          sessionFormat: payload.sessionFormat || "ONLINE",
        },
      },
      { headers },
    );
    return { ...response, data: normalize(response.data) };
  },

  schedule: (id, payload) => api.put(`/mentorships/${id}/schedule`, payload),

  // "Concluir reunião": o mentor confirma que a sessão aconteceu (scheduled -> in_progress).
  // A mentoria só vira "completed" quando o mentorado envia a avaliação dele.
  completeSession: (id) => api.post(`/mentorships/${id}/feedback/mentor`, { sessionCompleted: true }),

  // Nota e comentário do mentor ficam no aparelho (o backend não tem esses campos).
  async submitMentorFeedback(id, payload) {
    const feedback = {
      rating: payload.rating || 5,
      mentorNotes: payload.notes || "",
      menteeCompleted: Boolean(payload.sessionCompleted),
    };
    await saveLocalFeedback(String(id), feedback);
    return { data: feedback };
  },
};
