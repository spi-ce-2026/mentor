import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Button, Chip, HelperText, Surface, Text, TextInput, useTheme } from "react-native-paper";
import { useMentorProfile } from "../hooks/useMentorProfile";
import { tagService } from "../services/api";

const DEFAULT_AREAS = [
	"Desenvolvimento Web",
	"Desenvolvimento Mobile",
	"Dados & IA",
	"Produto & UX/UI",
	"Negócios & Startups",
	"Carreira & Liderança",
];

export default function ProfileRegistrationScreen() {
	const theme = useTheme();
	const { createProfile } = useMentorProfile();

	const [miniBio, setMiniBio] = useState("");
	const [selectedAreas, setSelectedAreas] = useState([]);
	const [availableAreas, setAvailableAreas] = useState(DEFAULT_AREAS);
	const [schedulingLink, setSchedulingLink] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");

	useEffect(() => {
		async function loadTags() {
			try {
				const response = await tagService.list();
				if (Array.isArray(response.data) && response.data.length > 0) {
					const names = response.data
						.map((tag) => (typeof tag === "string" ? tag : tag.name))
						.filter(Boolean);
					if (names.length > 0) setAvailableAreas(names);
				}
			} catch {
				// Mantém DEFAULT_AREAS caso o banco ainda não possua tags cadastradas
			}
		}
		loadTags();
	}, []);

	const toggleArea = (area) => {
		setSelectedAreas((prev) =>
			prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
		);
	};

	const handleSubmit = async () => {
		setErrorMessage("");

		if (miniBio.trim().length < 20) {
			setErrorMessage("Escreva uma minibio com pelo menos 20 caracteres.");
			return;
		}
		if (selectedAreas.length === 0) {
			setErrorMessage("Selecione pelo menos uma área de atuação.");
			return;
		}
		if (!schedulingLink.trim().startsWith("http")) {
			setErrorMessage("Informe um link de agendamento válido (iniciando com http:// ou https://).");
			return;
		}

		try {
			setSubmitting(true);
			await createProfile({
				miniBio: miniBio.trim(),
				areas: selectedAreas,
				schedulingLink: schedulingLink.trim(),
			});
		} catch (err) {
			const apiMsg =
				err?.response?.data?.message ||
				"Erro ao salvar perfil. Verifique se sua conta possui permissão MENTOR.";
			setErrorMessage(apiMsg);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<KeyboardAvoidingView
			style={[styles.flex, { backgroundColor: theme.colors.background }]}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
				<Surface style={[styles.banner, { backgroundColor: theme.colors.primaryContainer }]} elevation={0}>
					<Text variant="titleMedium" style={{ color: theme.colors.onPrimaryContainer, fontWeight: "700" }}>
						Bem-vindo à rede de mentores UberHub
					</Text>
					<Text variant="bodySmall" style={{ color: theme.colors.onPrimaryContainer, marginTop: 4 }}>
						Preencha seu perfil abaixo. Após o envio, a coordenação analisará seu cadastro para liberar sua agenda.
					</Text>
				</Surface>

				<Text variant="labelLarge" style={styles.label}>
					Minibio *
				</Text>
				<TextInput
					mode="outlined"
					placeholder="Conte sua experiência profissional, formação e como pode ajudar os mentorados..."
					value={miniBio}
					onChangeText={setMiniBio}
					multiline
					numberOfLines={4}
					style={styles.textArea}
				/>
				<HelperText type="info" visible>
					{miniBio.trim().length} caracteres (mínimo 20)
				</HelperText>

				<Text variant="labelLarge" style={styles.label}>
					Áreas de atuação *
				</Text>
				<View style={styles.chipsContainer}>
					{availableAreas.map((area) => {
						const selected = selectedAreas.includes(area);
						return (
							<Chip
								key={area}
								selected={selected}
								onPress={() => toggleArea(area)}
								style={[
									styles.chip,
									selected && { backgroundColor: theme.colors.secondaryContainer },
								]}
								textStyle={selected ? { color: theme.colors.onSecondaryContainer, fontWeight: "600" } : undefined}
							>
								{area}
							</Chip>
						);
					})}
				</View>

				<Text variant="labelLarge" style={styles.label}>
					Link de agendamento *
				</Text>
				<TextInput
					mode="outlined"
					placeholder="https://calendly.com/seu-usuario"
					value={schedulingLink}
					onChangeText={setSchedulingLink}
					autoCapitalize="none"
					keyboardType="url"
				/>

				{errorMessage ? (
					<HelperText type="error" visible style={styles.errorText}>
						{errorMessage}
					</HelperText>
				) : null}

				<Button
					mode="contained"
					onPress={handleSubmit}
					loading={submitting}
					disabled={submitting}
					style={styles.button}
					contentStyle={styles.buttonContent}
				>
					Enviar perfil para aprovação
				</Button>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

const styles = StyleSheet.create({
	flex: { flex: 1 },
	container: { padding: 16, paddingBottom: 32 },
	banner: { padding: 14, borderRadius: 10, marginBottom: 18 },
	label: { marginBottom: 6, marginTop: 10, fontWeight: "600" },
	textArea: { minHeight: 100 },
	chipsContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
	chip: { marginBottom: 2 },
	errorText: { marginTop: 8, fontSize: 13 },
	button: { marginTop: 22 },
	buttonContent: { paddingVertical: 6 },
});