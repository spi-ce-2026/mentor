import { MD3LightTheme } from "react-native-paper";

export const APP_NAME = "App do Mentor | UberHub";

export const theme = {
  ...MD3LightTheme,
  roundness: 10,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#0B2545",          // Azul-marinho UberHub
    onPrimary: "#FFFFFF",
    primaryContainer: "#D6E4FF",
    onPrimaryContainer: "#0B2545",
    secondary: "#00A8E8",        // Ciano vibrante UberHub
    onSecondary: "#FFFFFF",
    secondaryContainer: "#E0F4FC",
    onSecondaryContainer: "#003549",
    background: "#F5F7FA",
    surface: "#FFFFFF",
    surfaceVariant: "#E9EEF5",
    outline: "#CBD5E1",
  },
};