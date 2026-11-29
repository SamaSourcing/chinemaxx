// Comptes : email + mot de passe, téléphone (code OTP), Google / Facebook / TikTok (OAuth 2.0).
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db.js";

const SECRET = process.env.JWT_SECRET ?? "change-me-in-production";
const TOKEN_TTL = "30d";
const SITE_ORIGIN = process.env.SITE_ORIGIN ?? "https://samasourcing.github.io";
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:4000";

export const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, name: user.name, email: user.email }, SECRET, { expiresIn: TOKEN_TTL });

export function readUser(req) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, SECRET);
    return db.prepare("SELECT id, email, phone, name, role FROM users WHERE id = ?").get(payload.sub) ?? null;
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const user = readUser(req);
  if (!user) return res.status(401).json({ error: "authentification requise" });
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  const user = readUser(req);
  if (!user) return res.status(401).json({ error: "authentification requise" });
  if (user.role !== "admin") return res.status(403).json({ error: "accès réservé à l'administrateur" });
  req.user = user;
  next();
}

const publicUser = (u) => ({ id: u.id, email: u.email, phone: u.phone, name: u.name, role: u.role });

const PROVIDERS = {
  google: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userUrl: "https://www.googleapis.com/oauth2/v3/userinfo",
    scope: "openid email profile",
    id: () => process.env.GOOGLE_CLIENT_ID,
    secret: () => process.env.GOOGLE_CLIENT_SECRET,
  },
  facebook: {
    authUrl: "https://www.facebook.com/v20.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v20.0/oauth/access_token",
    userUrl: "https://graph.facebook.com/me?fields=id,name,email",
    scope: "email public_profile",
    id: () => process.env.FACEBOOK_APP_ID,
    secret: () => process.env.FACEBOOK_APP_SECRET,
  },
  tiktok: {
    authUrl: "https://www.tiktok.com/v2/auth/authorize/",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    userUrl: "https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url",
    scope: "user.info.basic",
    id: () => process.env.TIKTOK_CLIENT_KEY,
    secret: () => process.env.TIKTOK_CLIENT_SECRET,
  },
};

export const authRouter = express.Router();

authRouter.get("/providers", (_req, res) => {
  res.json({
    email: true,
    phone: true,
    google: Boolean(PROVIDERS.google.id() && PROVIDERS.google.secret()),
    facebook: Boolean(PROVIDERS.facebook.id() && PROVIDERS.facebook.secret()),
    tiktok: Boolean(PROVIDERS.tiktok.id() && PROVIDERS.tiktok.secret()),
  });
});

authRouter.post("/register", (req, res) => {
  const { email, password, name } = req.body ?? {};
  if (!email || !password || String(password).length < 8) {
    return res.status(400).json({ error: "email et mot de passe (8 caractères minimum) requis" });
  }
  const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (exists) return res.status(409).json({ error: "ce compte existe déjà" });
  const info = db
    .prepare("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)")
    .run(email, bcrypt.hashSync(String(password), 10), name ?? null);
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

authRouter.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email ?? "");
  if (!user || !user.password_hash || !bcrypt.compareSync(String(password ?? ""), user.password_hash)) {
    return res.status(401).json({ error: "identifiants incorrects" });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

// --- Téléphone : code à 6 chiffres -------------------------------------------------
authRouter.post("/phone/start", (req, res) => {
  const phone = String(req.body?.phone ?? "").replace(/[^\d+]/g, "");
  if (phone.length < 8) return res.status(400).json({ error: "numéro invalide" });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  db.prepare("DELETE FROM otp_codes WHERE phone = ?").run(phone);
  db.prepare("INSERT INTO otp_codes (phone, code, expires_at) VALUES (?, ?, ?)").run(
    phone,
    code,
    Date.now() + 10 * 60 * 1000,
  );
  if (process.env.SMS_WEBHOOK_URL) {
    fetch(process.env.SMS_WEBHOOK_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ phone, message: `ChineMaxx : votre code est ${code}` }),
    }).catch(() => {});
  }
  console.log(`[otp] ${phone} → ${code}`);
  res.json({ sent: true, devCode: process.env.NODE_ENV === "production" ? undefined : code });
});

authRouter.post("/phone/verify", (req, res) => {
  const phone = String(req.body?.phone ?? "").replace(/[^\d+]/g, "");
  const code = String(req.body?.code ?? "");
  const row = db.prepare("SELECT * FROM otp_codes WHERE phone = ?").get(phone);
  if (!row || row.code !== code || row.expires_at < Date.now()) {
    return res.status(401).json({ error: "code invalide ou expiré" });
  }
  db.prepare("DELETE FROM otp_codes WHERE phone = ?").run(phone);
  let user = db.prepare("SELECT * FROM users WHERE phone = ?").get(phone);
  if (!user) {
    const info = db.prepare("INSERT INTO users (phone, name) VALUES (?, ?)").run(phone, `Client ${phone.slice(-4)}`);
    user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

authRouter.get("/me", requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

// --- OAuth : Google, Facebook, TikTok ----------------------------------------------
const callbackUrl = (provider) => `${API_ORIGIN}/api/auth/oauth/${provider}/callback`;

authRouter.get("/oauth/:provider", (req, res) => {
  const p = PROVIDERS[req.params.provider];
  if (!p || !p.id() || !p.secret()) return res.status(503).json({ error: "fournisseur non configuré" });
  const state = jwt.sign({ p: req.params.provider, r: req.query.redirect ?? "" }, SECRET, { expiresIn: "10m" });
  const url = new URL(p.authUrl);
  url.searchParams.set("client_id", p.id());
  url.searchParams.set("redirect_uri", callbackUrl(req.params.provider));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", p.scope);
  url.searchParams.set("state", state);
  if (req.params.provider === "tiktok") url.searchParams.set("client_key", p.id());
  res.redirect(url.toString());
});

authRouter.get("/oauth/:provider/callback", async (req, res) => {
  const name = req.params.provider;
  const p = PROVIDERS[name];
  const { code, state } = req.query;
  if (!p || !code || !state) return res.status(400).send("Paramètres OAuth manquants");
  let payload;
  try {
    payload = jwt.verify(String(state), SECRET);
  } catch {
    return res.status(400).send("State OAuth invalide");
  }
  try {
    const body = new URLSearchParams({
      code: String(code),
      client_id: p.id(),
      client_secret: p.secret(),
      redirect_uri: callbackUrl(name),
      grant_type: "authorization_code",
    });
    const tokenRes = await fetch(p.tokenUrl, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body,
    });
    const tokenJson = await tokenRes.json();
    const access = tokenJson.access_token ?? tokenJson.accessToken;
    if (!access) throw new Error("pas de jeton d'accès");
    const userRes = await fetch(p.userUrl, {
      headers: { authorization: `Bearer ${access}`, accept: "application/json" },
    });
    const raw = await userRes.json();
    const profile =
      name === "tiktok"
        ? { id: raw?.data?.user?.open_id, name: raw?.data?.user?.display_name, email: null }
        : name === "google"
          ? { id: raw.sub, name: raw.name, email: raw.email }
          : { id: raw.id, name: raw.name, email: raw.email };
    if (!profile.id) throw new Error("profil incomplet");

    let user = db
      .prepare("SELECT * FROM users WHERE provider = ? AND provider_id = ?")
      .get(name, String(profile.id));
    if (!user && profile.email) user = db.prepare("SELECT * FROM users WHERE email = ?").get(profile.email);
    if (!user) {
      const info = db
        .prepare("INSERT INTO users (email, name, provider, provider_id) VALUES (?, ?, ?, ?)")
        .run(profile.email ?? null, profile.name ?? name, name, String(profile.id));
      user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
    } else if (!user.provider) {
      db.prepare("UPDATE users SET provider = ?, provider_id = ? WHERE id = ?").run(name, String(profile.id), user.id);
    }
    const token = signToken(user);
    const redirect = `${SITE_ORIGIN}/chinemaxx/admin/?token=${encodeURIComponent(token)}`;
    res.redirect(redirect);
  } catch (error) {
    console.error("[oauth]", name, error?.message ?? error);
    res.status(502).send("Connexion au fournisseur impossible");
  }
});

// Création du compte administrateur (une seule fois, via ADMIN_EMAIL / ADMIN_PASSWORD).
export function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(existing.id);
    return;
  }
  db.prepare("INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, 'admin')").run(
    email,
    bcrypt.hashSync(password, 10),
    "Sama",
  );
  console.log(`[admin] compte créé : ${email}`);
}
