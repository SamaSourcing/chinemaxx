// Point d'entrée de l'API ChineMaxx.
import express from "express";
import cors from "cors";
import { api } from "./routes.js";
import { authRouter, ensureAdmin } from "./auth.js";
import { db } from "./db.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const ORIGINS = (process.env.CORS_ORIGINS ?? "https://samasourcing.github.io,http://localhost:3000,http://localhost:4400")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({ origin: ORIGINS, credentials: false }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "chinemaxx-api", time: new Date().toISOString() });
});

app.use("/api/auth", authRouter);
app.use("/api", api);

app.use((req, res) => res.status(404).json({ error: "route inconnue", path: req.path }));

app.use((error, _req, res, _next) => {
  console.error("[api]", error);
  res.status(500).json({ error: "erreur interne" });
});

ensureAdmin();
if (db.prepare("SELECT COUNT(*) c FROM products").get().c === 0) {
  console.warn("[api] catalogue vide : lancez `npm run seed` pour importer les 121 produits.");
}

app.listen(PORT, () => console.log(`API ChineMaxx sur http://localhost:${PORT}`));
