import { api } from "@mentorias/auth";
import { DEMO_MENTOR_PROFILE, DEMO_TAGS } from "../mocks/demoData";

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

// Serviços de domínio em modo demonstração offline (evita timeout de rede no F12)
export const tagService = {
  list: async () => {
    await delay();
    return { data: DEMO_TAGS };
  },
};

export const mentorProfileService = {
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

export const mentorshipService = {
  listByMentor: () => api.get("/mentorships/mentor"),
  schedule: (id, payload) => api.put(`/mentorships/${id}/schedule`, payload),
  submitMentorFeedback: (id, payload) =>
    api.post(`/mentorships/${id}/feedback/mentor`, payload),
  updateStatus: (id, payload) => api.put(`/mentorships/${id}/status`, payload),
};