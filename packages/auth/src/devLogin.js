// ⚠️ PROVISÓRIO: login de desenvolvimento enquanto o auth-service (Render) responde 503.
// Liga com EXPO_PUBLIC_DEV_LOGIN=true no .env. Com ele, o botão "Entrar" não chama o Google
// nem o /auth/login: grava EXPO_PUBLIC_DEV_MENTOR_TOKEN como token e monta o usuário a partir
// do próprio JWT. Gere os tokens com: node scripts/dev-token.js
// Remover (ou deixar a flag desligada) assim que o login real voltar.

// Modo de dados do app: "mock" (padrão: offline, login pulado, dados de demonstração) ou
// "real" (backend na nuvem). Troque no .env com EXPO_PUBLIC_DATA_MODE e refaça o build.
export const DATA_MODE = process.env.EXPO_PUBLIC_DATA_MODE === "real" ? "real" : "mock";
export const IS_MOCK_MODE = DATA_MODE === "mock";

// Só vale no modo real.
export const DEV_LOGIN_ENABLED = !IS_MOCK_MODE && process.env.EXPO_PUBLIC_DEV_LOGIN === "true";
export const DEV_MENTOR_TOKEN = process.env.EXPO_PUBLIC_DEV_MENTOR_TOKEN || "";
export const DEV_MENTEE_TOKEN = process.env.EXPO_PUBLIC_DEV_MENTEE_TOKEN || "";

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

// Decodifica base64url sem depender de atob/Buffer (nem sempre existem no Hermes).
function decodeBase64Url(input) {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  let bits = 0;
  let value = 0;
  let output = "";
  for (const char of base64) {
    const index = BASE64_CHARS.indexOf(char);
    if (index < 0) continue;
    value = (value << 6) | index;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output += String.fromCharCode((value >> bits) & 0xff);
    }
  }
  return decodeURIComponent(
    output
      .split("")
      .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
      .join(""),
  );
}

export function decodeJwtPayload(token) {
  try {
    return JSON.parse(decodeBase64Url(token.split(".")[1] || ""));
  } catch {
    return null;
  }
}

// Usuário mínimo que o app precisa (id, nome, e-mail, papel), tirado do JWT de dev.
export function buildDevUser(token = DEV_MENTOR_TOKEN) {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  const id = payload.userId || payload.sub;
  return {
    id,
    uid: id,
    name: payload.name || `${id} (login provisório)`,
    displayName: payload.name || `${id} (login provisório)`,
    email: payload.email || `${id}@dev.uberhub.local`,
    role: "MENTOR",
    devLogin: true,
  };
}
