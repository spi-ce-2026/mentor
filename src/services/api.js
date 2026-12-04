import { api } from "@mentorias/auth";

// Serviços de domínio do app. O `api` do @mentorias/auth já envia o token e renova a sessão em 401.
export const tagService = {
	list: () => api.get("/tags"),
};

export const mentorProfileService = {
	getByMentorId: (mentorId) => api.get(`/profiles/mentor/${mentorId}`),
	create: (payload) => api.post("/profiles/mentor", payload),
	update: (payload) => api.put("/profiles/mentor", payload),
};

export const mentorshipService = {
	listByMentor: () => api.get("/mentorships/mentor"),
	schedule: (id, payload) => api.put(`/mentorships/${id}/schedule`, payload),
	submitMentorFeedback: (id, payload) => api.post(`/mentorships/${id}/feedback/mentor`, payload),
	updateStatus: (id, payload) => api.put(`/mentorships/${id}/status`, payload),
};