import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Chip,
  Dialog,
  Divider,
  FAB,
  HelperText,
  Portal,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { IS_MOCK_MODE, useAuth } from "@mentorias/auth";
import EmptyState from "../components/EmptyState";
import { useMentorProfile } from "../hooks/useMentorProfile";
import { DEMO_TAGS } from "../mocks/demoData";
import { tagService } from "../services/api";
import { mentorshipService } from "../services/mentorshipService";

const STATUS_LABELS = {
  pending: "Pendente",
  pending_match: "Aguardando match",
  matched: "Atribuída",
  scheduled: "Agendada",
  in_progress: "Em andamento",
  confirmed: "Confirmada",
  change_requested: "Alteração solicitada",
  completed: "Concluída",
  cancelled: "Cancelada",
};

const DEMO_EXPERTISE = DEMO_TAGS.map((t) => t.name);

function formatDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function getDefaultScheduleInput() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrow.setMinutes(0, 0, 0);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const dd = String(tomorrow.getDate()).padStart(2, "0");
  const hh = String(tomorrow.getHours()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:00`;
}

function parseUserDateToIso(input) {
  const trimmed = input.trim();
  const brMatch = trimmed.match(
    /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})$/,
  );
  if (brMatch) {
    const [, dd, mm, yyyy, hh, min] = brMatch;
    const d = new Date(
      Number(yyyy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(min),
    );
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const isoMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})/,
  );
  if (isoMatch) {
    const [, yyyy, mm, dd, hh, min] = isoMatch;
    const d = new Date(
      Number(yyyy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(min),
    );
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export default function MentorshipsScreen() {
  const theme = useTheme();
  const { profile } = useMentorProfile();

  const { user } = useAuth();
  const [availableExpertise, setAvailableExpertise] = useState(DEMO_EXPERTISE);
  const [info, setInfo] = useState("");
  const [mentorships, setMentorships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [createVisible, setCreateVisible] = useState(false);
  const [voucherInput, setVoucherInput] = useState("UBH-COMP-2026-22");
  const [selectedAreas, setSelectedAreas] = useState(
    IS_MOCK_MODE
      ? ["Governança & Compliance", "Integridade & LGPD"]
      : ["Java", "Carreira"],
  );
  const [createFormat, setCreateFormat] = useState("ONLINE");
  const [challengeInput, setChallengeInput] = useState("");
  const [submittingCreate, setSubmittingCreate] = useState(false);
  const [createError, setCreateError] = useState("");

  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [scheduledAtInput, setScheduledAtInput] = useState("");
  const [duration, setDuration] = useState("60");
  const [format, setFormat] = useState("ONLINE");
  const [meetingLink, setMeetingLink] = useState("");
  const [location, setLocation] = useState("");
  const [timezone, setTimezone] = useState("America/Sao_Paulo");
  const [submittingSchedule, setSubmittingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState("");

  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState("5");
  const [feedbackNotes, setFeedbackNotes] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  const loadMentorships = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");
      const response = await mentorshipService.listByMentor();
      setMentorships(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Não foi possível carregar suas mentorias.";
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadMentorships(false);
  }, [loadMentorships]);

  // Áreas reais do profile-service (/tags); se falhar, ficam as de demonstração.
  useEffect(() => {
    tagService
      .list()
      .then((response) => {
        const names = (response.data || []).map((t) => t.name).filter(Boolean);
        if (names.length > 0) setAvailableExpertise(names);
      })
      .catch(() => {});
  }, []);

  function toggleArea(area) {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area],
    );
  }

  async function handleConfirmCreate() {
    if (!voucherInput.trim()) {
      setCreateError("Informe o código do voucher.");
      return;
    }
    if (selectedAreas.length === 0) {
      setCreateError("Selecione pelo menos uma área de interesse.");
      return;
    }

    try {
      setSubmittingCreate(true);
      setCreateError("");
      const { data: created } = await mentorshipService.create({
        voucherId: voucherInput.trim(),
        expertise: selectedAreas,
        sessionFormat: createFormat,
        challengeDescription: challengeInput,
      });
      setChallengeInput("");
      setCreateVisible(false);
      // O matchmaking escolhe o mentor: a mentoria só aparece nesta lista se o match for você.
      if (created?.status === "pending_match" || !created?.mentorId) {
        setInfo("Mentoria criada, aguardando match.");
      } else {
        const score =
          typeof created.matchingScore === "number"
            ? ` (${Math.round(created.matchingScore * 100)}%)`
            : "";
        if (IS_MOCK_MODE || created.mentorId === user?.id) {
          setInfo(`Match com ${IS_MOCK_MODE ? created.mentorId : "você"}${score}.`);
        } else {
          setInfo(`Match com ${created.mentorId}${score}. Ela aparece na lista desse mentor.`);
        }
      }
      await loadMentorships(true);
    } catch (err) {
      setCreateError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          (err?.response?.status
            ? `Erro ao solicitar mentoria (HTTP ${err.response.status}).`
            : `Erro ao solicitar mentoria (${err?.message || "sem resposta do servidor"}).`),
      );
    } finally {
      setSubmittingCreate(false);
    }
  }

  function openScheduleModal(item) {
    const existing = item.scheduledSession;
    setScheduleTarget(item);
    setScheduleError("");
    setScheduledAtInput(
      existing?.scheduledAt
        ? existing.scheduledAt.slice(0, 16).replace("T", " ")
        : getDefaultScheduleInput(),
    );
    setDuration(existing?.duration ? String(existing.duration) : "60");
    setFormat(existing?.format || item.preferences?.sessionFormat || "ONLINE");
    setMeetingLink(
      existing?.meetingLink ||
        profile?.schedulingLink ||
        "https://calendly.com/lucas-montanheiro-uberhub/mentoria",
    );
    setLocation(existing?.location || "");
    setTimezone(existing?.timezone || "America/Sao_Paulo");
  }

  async function handleConfirmSchedule() {
    if (!scheduleTarget) return;

    const isoDate = parseUserDateToIso(scheduledAtInput);
    const durationMinutes = Number(duration);

    if (!isoDate) {
      setScheduleError(
        "Informe uma data/hora válida (ex: 2026-12-10 14:00 ou 10/12/2026 14:00).",
      );
      return;
    }
    if (!durationMinutes || durationMinutes <= 0) {
      setScheduleError("Informe a duração em minutos (ex: 60).");
      return;
    }
    if (format === "ONLINE" && !meetingLink.trim()) {
      setScheduleError("Informe o link da reunião para sessões online.");
      return;
    }
    if (format === "IN_PERSON" && !location.trim()) {
      setScheduleError("Informe o local para sessões presenciais.");
      return;
    }

    try {
      setSubmittingSchedule(true);
      setScheduleError("");
      await mentorshipService.schedule(scheduleTarget.id, {
        scheduledAt: isoDate,
        duration: durationMinutes,
        format,
        meetingLink: format === "ONLINE" ? meetingLink.trim() : "",
        location: format === "IN_PERSON" ? location.trim() : "",
        timezone: timezone.trim() || "America/Sao_Paulo",
      });
      setScheduleTarget(null);
      await loadMentorships(true);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Erro ao registrar o agendamento.";
      setScheduleError(msg);
    } finally {
      setSubmittingSchedule(false);
    }
  }

  async function handleCompleteSession(item) {
    try {
      await mentorshipService.completeSession(item.id);
      await loadMentorships(true);
    } catch (err) {
      setError(
        err?.response?.data?.message || "Não foi possível concluir a reunião.",
      );
    }
  }

  function openFeedbackModal(item) {
    setFeedbackTarget(item);
    setFeedbackRating("5");
    setFeedbackNotes("");
    setFeedbackError("");
  }

  async function handleConfirmFeedback() {
    if (!feedbackTarget) return;

    try {
      setSubmittingFeedback(true);
      setFeedbackError("");
      await mentorshipService.submitMentorFeedback(feedbackTarget.id, {
        sessionCompleted: true,
        rating: Number(feedbackRating),
        notes:
          feedbackNotes.trim() ||
          "Sessão concluída com plano de ação validado entre mentor e mentorado.",
      });
      setFeedbackTarget(null);
      await loadMentorships(true);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Erro ao enviar o feedback da sessão.";
      setFeedbackError(msg);
    } finally {
      setSubmittingFeedback(false);
    }
  }

  if (loading) {
    return (
      <View
        style={[styles.centered, { backgroundColor: theme.colors.background }]}
      >
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Carregando mentorias...</Text>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <FlatList
        data={mentorships}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          mentorships.length === 0 ? styles.emptyContainer : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadMentorships(true)}
          />
        }
        ListHeaderComponent={
          error || info ? (
            <>
              {error ? (
                <HelperText type="error" visible style={styles.errorBanner}>
                  {error}
                </HelperText>
              ) : null}
              {info ? (
                <HelperText type="info" visible style={styles.errorBanner}>
                  {info}
                </HelperText>
              ) : null}
            </>
          ) : null
        }
        ListEmptyComponent={
          <EmptyState
            icon="📅"
            title="Nenhuma mentoria atribuída"
            message="Toque em + Nova Mentoria abaixo para solicitar um match."
          />
        }
        renderItem={({ item }) => {
          const normalizedStatus = (item.status || "").toLowerCase();
          const statusLabel =
            STATUS_LABELS[normalizedStatus] || item.status || "Atribuída";
          const session = item.scheduledSession;
          const expertise = item.preferences?.expertise || [];

          const canSchedule =
            normalizedStatus !== "completed" &&
            normalizedStatus !== "cancelled" &&
            normalizedStatus !== "in_progress";

          const canComplete =
            Boolean(session?.scheduledAt) &&
            (normalizedStatus === "scheduled" ||
              normalizedStatus === "confirmed");

          // No backend, "Concluir reunião" leva a in_progress; "completed" só depois da
          // avaliação do mentorado. O mentor pode dar o feedback nos dois casos.
          const canFeedback =
            (normalizedStatus === "in_progress" ||
              normalizedStatus === "completed") &&
            !item.feedback;

          return (
            <Card style={styles.card} mode="outlined">
              <Card.Title
                title={`Mentoria #${item.id?.slice(-6) || ""}`}
                subtitle={`Mentor: ${item.mentorId || "Lucas Montanheiro"} • Mentorado: ${item.menteeId || "Não informado"}`}
                right={() => (
                  <Chip compact style={styles.statusChip}>
                    {statusLabel}
                  </Chip>
                )}
              />
              <Divider />
              <Card.Content style={styles.cardContent}>
                <Text variant="bodySmall" style={styles.metaText}>
                  Voucher: {item.voucherId || "N/A"}
                  {item.startupStage ? ` • Estágio: ${item.startupStage}` : ""}
                  {typeof item.matchingScore === "number"
                    ? ` • Compatibilidade: ${Math.round(item.matchingScore * 100)}%`
                    : ""}
                </Text>

                {item.challengeDescription ? (
                  <Text variant="bodyMedium" style={styles.challengeText}>
                    {item.challengeDescription}
                  </Text>
                ) : null}

                {expertise.length > 0 ? (
                  <View style={styles.chipsRow}>
                    {expertise.map((tag, index) => (
                      <Chip
                        key={`${tag}-${index}`}
                        compact
                        style={styles.tagChip}
                      >
                        {tag}
                      </Chip>
                    ))}
                  </View>
                ) : null}

                {session?.scheduledAt ? (
                  <View style={styles.sessionBox}>
                    <Text variant="labelMedium" style={styles.sessionTitle}>
                      Sessão agendada
                    </Text>
                    <Text variant="bodyMedium">
                      Data/Hora: {formatDateTime(session.scheduledAt)} (
                      {session.duration} min)
                    </Text>
                    <Text variant="bodySmall">
                      Formato: {session.format} • Fuso: {session.timezone}
                    </Text>
                    {session.meetingLink ? (
                      <Text variant="bodySmall" numberOfLines={1}>
                        Link: {session.meetingLink}
                      </Text>
                    ) : null}
                    {session.location ? (
                      <Text variant="bodySmall">Local: {session.location}</Text>
                    ) : null}
                  </View>
                ) : (
                  <Text variant="bodySmall" style={styles.pendingScheduleText}>
                    Match realizado! Clique em Agendar para definir data e horário.
                  </Text>
                )}

                {item.feedback ? (
                  <View style={styles.feedbackBox}>
                    <Text variant="labelMedium" style={styles.feedbackTitle}>
                      Feedback da Mentoria ({item.feedback.rating || 5}/5)
                    </Text>
                    {item.feedback.mentorNotes ? (
                      <Text variant="bodySmall">
                        {item.feedback.mentorNotes}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                <View style={styles.cardActions}>
                  {canSchedule ? (
                    <Button
                      mode="contained-tonal"
                      icon="calendar-clock"
                      onPress={() => openScheduleModal(item)}
                    >
                      {session?.scheduledAt ? "Reagendar" : "Agendar"}
                    </Button>
                  ) : null}

                  {canComplete ? (
                    <Button
                      mode="contained"
                      icon="check-circle-outline"
                      onPress={() => handleCompleteSession(item)}
                    >
                      Concluir Reunião
                    </Button>
                  ) : null}

                  {canFeedback ? (
                    <Button
                      mode="contained"
                      icon="message-draw"
                      onPress={() => openFeedbackModal(item)}
                    >
                      Feedback
                    </Button>
                  ) : null}
                </View>
              </Card.Content>
            </Card>
          );
        }}
      />

      <FAB
        icon="plus"
        label="Nova Mentoria"
        style={styles.fab}
        onPress={() => {
          setCreateError("");
          setCreateVisible(true);
        }}
      />

      <Portal>
        <Dialog
          visible={createVisible}
          onDismiss={() => setCreateVisible(false)}
        >
          <Dialog.Title>Solicitar Mentoria</Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView contentContainerStyle={styles.dialogContent}>
              <TextInput
                label="Código do Voucher"
                value={voucherInput}
                onChangeText={setVoucherInput}
                mode="outlined"
                autoCapitalize="characters"
                disabled={submittingCreate}
              />

              <Text variant="labelLarge">Áreas de interesse</Text>
              <View style={styles.chipsRow}>
                {availableExpertise.map((area) => (
                  <Chip
                    key={area}
                    selected={selectedAreas.includes(area)}
                    onPress={() => toggleArea(area)}
                    showSelectedCheck
                  >
                    {area}
                  </Chip>
                ))}
              </View>

              <TextInput
                label="Desafio ou objetivo (opcional)"
                value={challengeInput}
                onChangeText={setChallengeInput}
                mode="outlined"
                multiline
                numberOfLines={2}
                placeholder="Ex: Revisão de contrato B2B (ou deixe vazio)"
                disabled={submittingCreate}
              />

              <SegmentedButtons
                value={createFormat}
                onValueChange={setCreateFormat}
                buttons={[
                  { value: "ONLINE", label: "Online" },
                  { value: "IN_PERSON", label: "Presencial" },
                ]}
              />

              {createError ? (
                <HelperText type="error" visible>
                  {createError}
                </HelperText>
              ) : null}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button
              onPress={() => setCreateVisible(false)}
              disabled={submittingCreate}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleConfirmCreate}
              loading={submittingCreate}
              disabled={submittingCreate}
            >
              Buscar Match
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={Boolean(scheduleTarget)}
          onDismiss={() => setScheduleTarget(null)}
        >
          <Dialog.Title>Registrar Agendamento</Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView contentContainerStyle={styles.dialogContent}>
              <SegmentedButtons
                value={format}
                onValueChange={setFormat}
                buttons={[
                  { value: "ONLINE", label: "Online" },
                  { value: "IN_PERSON", label: "Presencial" },
                ]}
              />

              <TextInput
                label="Data e hora (AAAA-MM-DD HH:mm)"
                value={scheduledAtInput}
                onChangeText={setScheduledAtInput}
                mode="outlined"
                placeholder="2026-12-10 14:00"
                disabled={submittingSchedule}
              />

              <TextInput
                label="Duração (minutos)"
                value={duration}
                onChangeText={setDuration}
                mode="outlined"
                keyboardType="numeric"
                disabled={submittingSchedule}
              />

              {format === "ONLINE" ? (
                <TextInput
                  label="Link da reunião"
                  value={meetingLink}
                  onChangeText={setMeetingLink}
                  mode="outlined"
                  autoCapitalize="none"
                  keyboardType="url"
                  disabled={submittingSchedule}
                />
              ) : (
                <TextInput
                  label="Local do encontro"
                  value={location}
                  onChangeText={setLocation}
                  mode="outlined"
                  disabled={submittingSchedule}
                />
              )}
<TextInput
                label="Fuso horário"
                value={timezone}
                onChangeText={setTimezone}
                mode="outlined"
                disabled={submittingSchedule}
              />

              {scheduleError ? (
                <HelperText type="error" visible>
                  {scheduleError}
                </HelperText>
              ) : null}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button
              onPress={() => setScheduleTarget(null)}
              disabled={submittingSchedule}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleConfirmSchedule}
              loading={submittingSchedule}
              disabled={submittingSchedule}
            >
              Confirmar
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={Boolean(feedbackTarget)}
          onDismiss={() => setFeedbackTarget(null)}
        >
          <Dialog.Title>Feedback da Mentoria</Dialog.Title>
          <Dialog.Content style={styles.dialogContent}>
            <Text variant="bodyMedium">
              Como você avalia o aproveitamento desta reunião?
            </Text>
            <SegmentedButtons
              value={feedbackRating}
              onValueChange={setFeedbackRating}
              buttons={[
                { value: "5", label: "Excelente (5/5)" },
                { value: "4", label: "Bom (4/5)" },
                { value: "3", label: "Regular (3/5)" },
              ]}
            />
            <TextInput
              label="Principais encaminhamentos / Parecer"
              value={feedbackNotes}
              onChangeText={setFeedbackNotes}
              mode="outlined"
              multiline
              numberOfLines={3}
              placeholder="Ex: Matriz de riscos validada e próximos passos definidos..."
              disabled={submittingFeedback}
            />
            {feedbackError ? (
              <HelperText type="error" visible>
                {feedbackError}
              </HelperText>
            ) : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => setFeedbackTarget(null)}
              disabled={submittingFeedback}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleConfirmFeedback}
              loading={submittingFeedback}
              disabled={submittingFeedback}
            >
              Enviar Feedback
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 88,
    gap: 14,
  },
  errorBanner: {
    marginBottom: 8,
  },
  card: {
    marginBottom: 12,
  },
  statusChip: {
    marginRight: 12,
  },
  cardContent: {
    paddingTop: 12,
    gap: 8,
  },
  metaText: {
    opacity: 0.75,
  },
  challengeText: {
    marginVertical: 2,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  tagChip: {
    marginRight: 4,
  },
  sessionBox: {
    marginTop: 6,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "rgba(11, 37, 69, 0.06)",
    gap: 4,
  },
  sessionTitle: {
    fontWeight: "bold",
  },
  feedbackBox: {
    marginTop: 6,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "rgba(46, 125, 50, 0.08)",
    gap: 4,
  },
  feedbackTitle: {
    fontWeight: "bold",
    color: "#2E7D32",
  },
  pendingScheduleText: {
    marginTop: 4,
    fontStyle: "italic",
    opacity: 0.7,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 10,
  },
  dialogContent: {
    gap: 12,
    paddingVertical: 8,
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 16,
  },
});