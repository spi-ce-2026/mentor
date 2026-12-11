import { api, DEV_LOGIN_ENABLED, IS_MOCK_MODE } from "@mentorias/auth";
import { DEMO_MENTOR_PROFILE, DEMO_TAGS } from "../mocks/demoData";

// Serviços de domínio do app. O `api` do @mentorias/auth já envia o token e renova a sessão em 401.
// Mentorias: ver ./mentorshipService.js. EXPO_PUBLIC_DATA_MODE=mock (padrão) usa só dados locais.

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

const mockTagService = {
  list: async () => {
    await delay();
    return { data: DEMO_TAGS };
  },
};

const mockMentorProfileService = {
  getByMentorId: async () => {
    await delay();
    return { data: DEMO_MENTOR_PROFILE };
  },
  create: async (payload) => {
    await delay();
    return { data: { ...DEMO_MENTOR_PROFILE, ...payload } };
  },
  update: async (payload) => {
    await delay();
    return { data: { ...DEMO_MENTOR_PROFILE, ...payload } };
  },
};

const realTagService = {
  // Tags reais do profile-service. Se ele falhar (Render hibernando, 5xx), cai nas tags de
  // demonstração para a tela não ficar vazia.
  list: async () => {
    try {
      const response = await api.get("/tags");
      if (Array.isArray(response.data) && response.data.length > 0) return response;
    } catch {
      // segue para o fallback
    }
    return { data: DEMO_TAGS, fallback: true };
  },
};

const realMentorProfileService = {
  getByMentorId: async (mentorId) => {
    try {
      return await api.get(`/profiles/mentor/${mentorId}`);
    } catch (err) {
      // ⚠️ PROVISÓRIO: no login de dev o usuário (ex.: mentor-demo-1) não existe no
      // profile-service real; usamos o perfil de demonstração aprovado para abrir as abas.
      if (DEV_LOGIN_ENABLED) {
        return { data: { ...DEMO_MENTOR_PROFILE, id: mentorId, userId: mentorId }, fallback: true };
      }
      throw err;
    }
  },
  create: (payload) => api.post("/profiles/mentor", payload),
  update: (payload) => api.put("/profiles/mentor", payload),
};

export const tagService = IS_MOCK_MODE ? mockTagService : realTagService;
export const mentorProfileService = IS_MOCK_MODE ? mockMentorProfileService : realMentorProfileService;
