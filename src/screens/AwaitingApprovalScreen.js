import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import EmptyState from "../components/EmptyState";
import { useMentorProfile } from "../hooks/useMentorProfile";

export default function AwaitingApprovalScreen() {
	const { profile, refetch } = useMentorProfile();
	const [refreshing, setRefreshing] = useState(false);

	const isRejected = profile?.status === "REJECTED";
	const rejectionReason =
		profile?.rejectionReason ||
		profile?.reason ||
		profile?.feedback;

	async function handleRefresh() {
		try {
			setRefreshing(true);
			await refetch();
		} finally {
			setRefreshing(false);
		}
	}

	return (
		<ScrollView contentContainerStyle={styles.container}>
			{isRejected ? (
				<EmptyState
					icon="❌"
					title="Perfil reprovado"
					message={
						rejectionReason
							? `Motivo informado pela coordenação:\n"${rejectionReason}"`
							: "Seu cadastro foi reprovado pela coordenação. Revise suas informações ou entre em contato com o administrador."
					}
				/>
			) : (
				<EmptyState
					icon="⏳"
					title="Perfil em análise"
					message="Seu cadastro foi enviado e está aguardando a aprovação da coordenação para liberar sua agenda."
				/>
			)}

			<View style={styles.actions}>
				<TouchableOpacity
					style={[styles.button, refreshing && styles.buttonDisabled]}
					onPress={handleRefresh}
					disabled={refreshing}
				>
					<Text style={styles.buttonText}>
						{refreshing ? "Verificando status..." : "Atualizar status"}
					</Text>
				</TouchableOpacity>
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		justifyContent: "center",
		paddingBottom: 32,
	},
	actions: {
		paddingHorizontal: 24,
		marginTop: -12,
	},
	button: {
		backgroundColor: "#0B2545",
		paddingVertical: 14,
		borderRadius: 10,
		alignItems: "center",
	},
	buttonDisabled: {
		opacity: 0.6,
	},
	buttonText: {
		color: "#FFFFFF",
		fontSize: 15,
		fontWeight: "600",
	},
});