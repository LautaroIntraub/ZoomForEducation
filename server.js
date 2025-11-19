require("dotenv").config({ path: __dirname + "/.env" });
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/signature", (req, res) => {
  console.log("Signature request received");

  const { meetingNumber, role = 0, expirationSeconds } = req.body || {};
  if (!process.env.ZOOM_SDK_SECRET) {
    console.log("Missing SDK creds on server (.env)");
    return res
      .status(500)
      .json({ error: "Missing SDK creds on server (.env)" });
  }
  if (!meetingNumber) {
    console.log("meetingNumber requerido");
    return res.status(400).json({ error: "meetingNumber requerido" });
  }

  const iat = Math.floor(Date.now() / 1000) - 30;
  const expSecs = Number(expirationSeconds) || 60 * 60; // 1h
  const exp = iat + expSecs;
  const tokenExp = exp;

  console.log("🔍 Environment check:");
  console.log(
    "NEXT_PUBLIC_ZOOM_SDK_KEY:",
    process.env.NEXT_PUBLIC_ZOOM_SDK_KEY
  );
  console.log(
    "ZOOM_SDK_SECRET:",
    process.env.ZOOM_SDK_SECRET ? "***SET***" : "NOT SET"
  );

  const payload = {
    appKey: process.env.NEXT_PUBLIC_ZOOM_SDK_KEY,
    mn: String(meetingNumber).trim(),
    role: Number(role),
    iat,
    exp,
    tokenExp,
  };

  console.log("🔍 Payload being signed:", payload);

  try {
    const signature = jwt.sign(payload, process.env.ZOOM_SDK_SECRET, {
      algorithm: "HS256",
    });
    const body = { signature };
    if (process.env.DEBUG_SIGNATURE === "1") body.debugPayload = payload;
    return res.json(body);
  } catch (e) {
    return res
      .status(500)
      .json({ error: "No se pudo firmar", detail: e?.message });
  }
});

// ======= Webhook endpoint =======
app.post("/webhook", (req, res) => {
  const zoomSignature = req.headers["x-zm-signature"]; // firma del header
  const zoomSecretToken = process.env.ZOOM_WEBHOOK_SECRET_TOKEN;

  // Validacion erronea
  /*if (zoomSecretToken && req.headers.authorization !== `Bearer ${zoomSecretToken}`) {
    console.log(' Header Authorization:', req.headers.authorization);
    console.log(' Esperado:', `Bearer ${zoomSecretToken}`);
    console.warn(' Token de autorización inválido');
    return res.status(401).send('Unauthorized');
  }*/

  const event = req.body.event;
  const payload = req.body.payload || {};

  console.log("Webhook recibido:", event);

  switch (event) {
    case "endpoint.url_validation":
      const plainToken = req.body.payload.plainToken;
      const hashForValidate = crypto
        .createHmac("sha256", zoomSecretToken)
        .update(plainToken)
        .digest("hex");
      return res.json({
        plainToken,
        encryptedToken: hashForValidate,
      });

    case "meeting.started":
      console.log(`Reunión iniciada: ${payload.object?.id}`);
      break;

    case "meeting.ended":
      console.log(`Reunión finalizada: ${payload.object?.id}`);
      break;

    case "meeting.participant_joined":
      console.log(
        `Participante unido: ${payload.object?.participant?.user_name}`
      );
      break;

    case "meeting.participant_left":
      console.log(
        `Participante salió: ${payload.object?.participant?.user_name}`
      );
      break;

    default:
      console.log("Evento no manejado:", event);
  }

  return res.status(200).send("OK");
});

const PORT = process.env.AUTH_PORT || 4000
app.listen(PORT, () => console.log(`Auth server en http://localhost:${PORT}`))
