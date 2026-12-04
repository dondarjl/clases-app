// Uso: node --env-file=.env.local scripts/get-refresh-token.mjs
import http from "http";
import { google } from "googleapis";

const redirect = "http://localhost:3001";
const auth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, redirect);
const url = auth.generateAuthUrl({
  access_type: "offline", prompt: "consent",
  scope: ["https://www.googleapis.com/auth/calendar.events", "https://www.googleapis.com/auth/calendar.freebusy"],
});
console.log("Abre esta URL en el navegador y autoriza con tu cuenta:\n\n" + url + "\n");

http.createServer(async (req, res) => {
  const code = new URL(req.url, redirect).searchParams.get("code");
  if (!code) return res.end("Falta el código");
  const { tokens } = await auth.getToken(code);
  res.end("Listo, vuelve a la terminal.");
  console.log("GOOGLE_REFRESH_TOKEN=" + tokens.refresh_token);
  process.exit(0);
}).listen(3001);
