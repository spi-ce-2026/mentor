import { IS_MOCK_MODE } from "@mentorias/auth";
import { mentorshipService as mockService } from "./mentorshipService.mock";
import { mentorshipService as realService } from "./mentorshipService.real";

// EXPO_PUBLIC_DATA_MODE=mock (padrão, offline, para a apresentação) ou real (backend na nuvem).
export const mentorshipService = IS_MOCK_MODE ? mockService : realService;
