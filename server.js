import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const isValidEmail = (email) => {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
};

app.post("/api/contact", async (req, res) => {
  const { nome, email, whatsapp, mensagem } = req.body || {};

  if (!isNonEmptyString(nome) || nome.trim().length < 2) {
    return res.status(400).json({ ok: false, error: "Nome invalido." });
  }

  if (!isNonEmptyString(email) || !isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: "E-mail invalido." });
  }

  if (!isNonEmptyString(mensagem) || mensagem.trim().length < 10) {
    return res.status(400).json({ ok: false, error: "Mensagem muito curta." });
  }

  const payload = {
    nome: nome.trim(),
    email: email.trim(),
    whatsapp: typeof whatsapp === "string" ? whatsapp.trim() : "",
    mensagem: mensagem.trim(),
    receivedAt: new Date().toISOString(),
  };

  console.info("[contact]", payload);

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const hookResponse = await fetch(webhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!hookResponse.ok) {
        return res.status(502).json({
          ok: false,
          error: "Falha ao encaminhar mensagem. Tente novamente.",
        });
      }
    } catch {
      return res.status(502).json({
        ok: false,
        error: "Falha ao encaminhar mensagem. Tente novamente.",
      });
    }
  }

  return res.status(200).json({ ok: true });
});

app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));
app.use("/assets", express.static(path.join(__dirname, "assets")));

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: "Nao encontrado." });
});

app.listen(PORT, () => {
  console.log(`Servidor em http://localhost:${PORT}`);
});
