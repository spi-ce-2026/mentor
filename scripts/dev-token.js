// ⚠️ PROVISÓRIO: gera JWTs HS256 de desenvolvimento para testar o app sem o auth-service.
// Uso: node scripts/dev-token.js [userId] [ROLES] [dias]
//   node scripts/dev-token.js mentor-demo-1 MENTOR
//   node scripts/dev-token.js mentee-app-demo MENTEE
// O segredo precisa ser o mesmo JWT_SECRET das VMs (padrão de dev do time abaixo).
const crypto = require("crypto");

const [userId = "mentor-demo-1", roles = "MENTOR", days = "30"] = process.argv.slice(2);
const secret = process.env.JWT_SECRET || "uberhub-mentorias-default-dev-jwt-secret-key-2026";
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

const now = Math.floor(Date.now() / 1000);
const header = b64({ alg: "HS256", typ: "JWT" });
const payload = b64({
  sub: userId,
  userId,
  roles: roles.split(","),
  iat: now,
  exp: now + Number(days) * 86400,
});
const signature = crypto.createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url");

console.log(`${header}.${payload}.${signature}`);
