import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
	Avatar,
	Button,
	Card,
	Chip,
	Divider,
	HelperText,
	Text,
	TextInput,
	useTheme,
} from "react-native-paper";
import { useAuth } from "@mentorias/auth";
import { useMentorProfile } from "../hooks/useMentorProfile";

export default function AccountScreen() {
	const theme = useTheme();
	const { user, logout } = useAuth();
	const { profile, updateProfile } = useMentorProfile();

	const [editing, setEditing] = useState(false);
	const [miniBio, setMiniBio] = useState("");
	const [areasText, setAreasText] = useState("");
	const [schedulingLink, setSchedulingLink] = useState("");
	const [saving, setSaving] = useState(false);
	const [feedback, setFeedback] = useState({ type: "", message: "" });

	const initial = user?.name?.charAt(0)?.toUpperCase() || "?";

	useEffect(() => {
		if (profile) {
			setMiniBio(profile.miniBio || "");
			setAreasText(Array.isArray(profile.areas) ? profile.areas.join(", ") : "");
			setSchedulingLink(profile.schedulingLink || "");
		}
	}, [profile]);

	function handleStartEdit() {
		setFeedback({ type: "", message: "" });
		setMiniBio(profile?.miniBio || "");
		setAreasText(Array.isArray(profile?.areas) ? profile.areas.join(", ") : "");
		setSchedulingLink(profile?.schedulingLink || "");
		setEditing(true);
	}

	function handleCancelEdit() {
		setEditing(false);
		setFeedback({ type: "", message: "" });
	}

	async function handleSave() {
		const parsedAreas = areasText
			.split(",")
			.map((item) => item.trim())
			.filter(Boolean);

		if (!miniBio.trim() || parsedAreas.length === 0 || !schedulingLink.trim()) {
			setFeedback({
				type: "error",
				message: "Preencha a minibio, pelo menos uma área de atuação e o link de agendamento.",
			});
			return;
		}

		try {
			setSaving(true);
			setFeedback({ type: "", message: "" });
			await updateProfile({
				miniBio: miniBio.trim(),
				areas: parsedAreas,
				schedulingLink: schedulingLink.trim(),
			});
			setEditing(false);
			setFeedback({
				type: "success",
				message: "Perfil atualizado com sucesso!",
			});
		} catch (err) {
			const apiMessage =
				err?.response?.data?.message ||
				err?.response?.data?.error ||
				"Não foi possível atualizar o perfil. Verifique os dados e tente novamente.";
			setFeedback({ type: "error", message: apiMessage });
		} finally {
			setSaving(false);
		}
	}

	return (
		<ScrollView
			style={{ backgroundColor: theme.colors.background }}
			contentContainerStyle={styles.container}
			keyboardShouldPersistTaps="handled"
		>
			<View style={styles.header}>
				{user?.picture ? (
					<Avatar.Image size={88} source={{ uri: user.picture }} />
				) : (
					<Avatar.Text size={88} label={initial} />
				)}
				<Text variant="titleLarge" style={styles.name}>
					{user?.name}
				</Text>
				<Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
					{user?.email}
				</Text>
				<Text variant="bodySmall" style={[styles.roles, { color: theme.colors.onSurfaceVariant }]}>
					Papéis: {user?.role}
				</Text>
			</View>

			<Card style={styles.card} mode="outlined">
				<Card.Title
					title="Perfil de Mentor"
					subtitle={profile?.status ? `Status: ${profile.status}` : undefined}
					right={(props) =>
						!editing ? (
							<Button {...props} mode="text" icon="pencil" onPress={handleStartEdit}>
								Editar
							</Button>
						) : null
					}
				/>
				<Divider />
				<Card.Content style={styles.cardContent}>
					{editing ? (
						<View style={styles.form}>
							<TextInput
								label="Minibio"
								value={miniBio}
								onChangeText={setMiniBio}
								mode="outlined"
								multiline
								numberOfLines={4}
								disabled={saving}
							/>

							<TextInput
								label="Áreas de atuação (separadas por vírgula)"
								value={areasText}
								onChangeText={setAreasText}
								mode="outlined"
								placeholder="Ex: UI Design, UX Design, React Native"
								disabled={saving}
							/>

							<TextInput
								label="Link de agendamento"
								value={schedulingLink}
								onChangeText={setSchedulingLink}
								mode="outlined"
								autoCapitalize="none"
								keyboardType="url"
								placeholder="https://calendly.com/seu-usuario"
								disabled={saving}
							/>

							{feedback.message ? (
								<HelperText type={feedback.type === "error" ? "error" : "info"} visible>
									{feedback.message}
								</HelperText>
							) : null}

							<View style={styles.editActions}>
								<Button
									mode="outlined"
									onPress={handleCancelEdit}
									disabled={saving}
									style={styles.actionBtn}
								>
									Cancelar
								</Button>
								<Button
									mode="contained"
									onPress={handleSave}
									loading={saving}
									disabled={saving}
									style={styles.actionBtn}
								>
									Salvar
								</Button>
							</View>
						</View>
					) : (
						<View style={styles.details}>
							<Text variant="labelMedium" style={styles.label}>
								Minibio
							</Text>
							<Text variant="bodyMedium" style={styles.value}>
								{profile?.miniBio || "Não informada"}
							</Text>

							<Text variant="labelMedium" style={styles.label}>
								Áreas de atuação
							</Text>
							<View style={styles.chipsRow}>
								{Array.isArray(profile?.areas) && profile.areas.length > 0 ? (
									profile.areas.map((area, idx) => (
										<Chip key={`${area}-${idx}`} compact style={styles.chip}>
											{area}
										</Chip>
									))
								) : (
									<Text variant="bodyMedium">Nenhuma área informada</Text>
								)}
							</View>

							<Text variant="labelMedium" style={styles.label}>
								Link de agendamento
							</Text>
							<Text variant="bodyMedium" style={styles.value}>
								{profile?.schedulingLink || "Não informado"}
							</Text>

							{feedback.message ? (
								<HelperText type={feedback.type === "error" ? "error" : "info"} visible>
									{feedback.message}
								</HelperText>
							) : null}
						</View>
					)}
				</Card.Content>
			</Card>

			<Button mode="outlined" icon="logout" onPress={logout} style={styles.logoutButton}>
				Sair
			</Button>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		padding: 20,
		paddingTop: 32,
		paddingBottom: 40,
	},
	header: {
		alignItems: "center",
		marginBottom: 24,
	},
	name: {
		marginTop: 16,
		fontWeight: "bold",
		textAlign: "center",
	},
	roles: {
		marginTop: 6,
	},
	card: {
		width: "100%",
	},
	cardContent: {
		paddingTop: 16,
	},
	details: {
		gap: 8,
	},
	label: {
		opacity: 0.7,
		marginTop: 6,
	},
	value: {
		marginBottom: 4,
	},
	chipsRow: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 8,
		marginVertical: 4,
	},
	chip: {
		marginRight: 4,
	},
	form: {
		gap: 12,
	},
	editActions: {
		flexDirection: "row",
		justifyContent: "flex-end",
		gap: 12,
		marginTop: 8,
	},
	actionBtn: {
		minWidth: 110,
	},
	logoutButton: {
		marginTop: 28,
		alignSelf: "center",
		minWidth: 160,
	},
});