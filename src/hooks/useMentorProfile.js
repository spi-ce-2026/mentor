import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@mentorias/auth";
import { mentorProfileService } from "../services/api";

const MentorProfileContext = createContext(null);

export function MentorProfileProvider({ children }) {
	const { user, isAuthenticated } = useAuth();
	const [loading, setLoading] = useState(true);
	const [status, setStatus] = useState(null);
	const [profile, setProfile] = useState(null);

	const fetchProfile = useCallback(async () => {
		if (!isAuthenticated || !user?.id) {
			setLoading(false);
			setStatus(null);
			setProfile(null);
			return;
		}

		try {
			setLoading(true);
			const response = await mentorProfileService.getByMentorId(user.id);
			setProfile(response.data);
			setStatus(response.data?.status ?? "PENDING");
		} catch (err) {
			if (err?.response?.status === 404) {
				setProfile(null);
				setStatus(null);
			}
		} finally {
			setLoading(false);
		}
	}, [isAuthenticated, user?.id]);

	useEffect(() => {
		fetchProfile();
	}, [fetchProfile]);

	const createProfile = async ({ miniBio, areas, schedulingLink }) => {
		const response = await mentorProfileService.create({
			miniBio,
			areas,
			schedulingLink,
		});
		setProfile(response.data);
		setStatus(response.data?.status ?? "PENDING");
		return response.data;
	};

	const updateProfile = async ({ miniBio, areas, schedulingLink }) => {
		const response = await mentorProfileService.update({
			miniBio,
			areas,
			schedulingLink,
		});
		setProfile(response.data);
		setStatus(response.data?.status ?? status);
		return response.data;
	};

	return (
		<MentorProfileContext.Provider
			value={{ loading, status, profile, refetch: fetchProfile, createProfile, updateProfile }}
		>
			{children}
		</MentorProfileContext.Provider>
	);
}

export function useMentorProfile() {
	const context = useContext(MentorProfileContext);
	if (!context) {
		throw new Error("useMentorProfile deve ser usado dentro de MentorProfileProvider");
	}
	return context;
}