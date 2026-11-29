"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { API_ENABLED, API_URL, apiFetch, getToken, setToken } from "@/lib/api";
import { formatUsd } from "@/lib/whatsapp/message";

type Stats = {
  products: number;
  productsInactive: number;
  categories: number;
  carts: number;
  cartsToday: number;
  revenueUsd: number;
  users: number;
};

type CartLine = { productId: string; name: string; quantity: number; unitPriceUsd: number; subtotalUsd: number };
type Cart = {
  id: number;
  ref: string;
  customer: string | null;
  phone: string | null;
  totalUsd: number;
  units: number;
  items: number;
  status: string;
  createdAt: string;
  lines: CartLine[];
};
type AdminProduct = {
  id: string;
  name: string;
  nameFr: string;
  category: string;
  subcategory: string | null;
  priceUsd: number;
  priceIsEstimate: number;
  image: string | null;
  active: number;
};
type AdminCategory = { slug: string; label: string; parent: string | null; products: number; active: number };

const STATUS_LABELS: Record<string, string> = {
  recu: "Reçu",
  en_cours: "En cours",
  devis_envoye: "Devis envoyé",
  clos: "Clos",
};

export default function AdminPage() {
  const [token, setTokenState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<"apercu" | "paniers" | "produits" | "categories">("apercu");

  useEffect(() => {
    const url = new URL(window.location.href);
    const fromUrl = url.searchParams.get("token");
    if (fromUrl) {
      setToken(fromUrl);
      url.searchParams.delete("token");
      window.history.replaceState({}, "", url.toString());
    }
    setTokenState(getToken());
    setReady(true);
  }, []);

  const onLogin = (value: string) => {
    setToken(value);
    setTokenState(value);
  };

  if (!ready) return <div className="container-cm py-24 text-[14px] text-cm-ink-muted">Chargement…</div>;
  if (!API_ENABLED) return <ApiMissing />;
  if (!token) return <Login onLogin={onLogin} />;
  return (
    <AdminShell
      tab={tab}
      setTab={setTab}
      onLogout={() => {
        setToken(null);
        setTokenState(null);
      }}
    />
  );
}

function ApiMissing() {
  return (
    <div className="container-cm flex justify-center py-16 md:py-24">
      <div className="w-full max-w-lg border border-cm-line bg-white p-6 md:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cm-accent">Espace administration</p>
        <h1 className="mt-2 text-2xl">Backend à connecter</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-cm-ink-muted">
          Le tableau de bord a besoin de l&apos;API ChineMaxx (dossier <code>server/</code>, SQLite + Docker).
          Une fois l&apos;API hébergée, reconstruire le site avec la variable{" "}
          <code>NEXT_PUBLIC_API_URL=https://votre-domaine-api</code>.
        </p>
        <Link href="/" className="btn btn-outline mt-5 w-full">
          Retour au site
        </Link>
      </div>
    </div>
  );
}

// --- Connexion ---------------------------------------------------------------------
function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [providers, setProviders] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Record<string, boolean>>("/api/auth/providers")
      .then(setProviders)
      .catch(() => setProviders({}));
  }, []);

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await apiFetch<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onLogin(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible");
    } finally {
      setBusy(false);
    }
  };

  const startPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await apiFetch<{ devCode?: string }>("/api/auth/phone/start", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
      setCodeSent(true);
      setDevCode(data.devCode ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Envoi impossible");
    } finally {
      setBusy(false);
    }
  };

  const verifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await apiFetch<{ token: string }>("/api/auth/phone/verify", {
        method: "POST",
        body: JSON.stringify({ phone, code }),
      });
      onLogin(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code invalide");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-cm flex justify-center py-16 md:py-24">
      <div className="w-full max-w-md border border-cm-line bg-white p-6 md:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cm-accent">ChineMaxx</p>
        <h1 className="mt-2 text-2xl">Espace administration</h1>
        <p className="mt-2 text-[13px] leading-relaxed text-cm-ink-muted">
          Réservé à l&apos;équipe Sama : catalogue, paniers reçus et statistiques.
        </p>

        <div className="mt-5 flex border border-cm-line text-[12px] font-bold uppercase tracking-wide">
          {(["email", "phone"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`flex-1 py-2 ${mode === m ? "bg-cm-ink text-white" : "text-cm-ink-muted"}`}
            >
              {m === "email" ? "Email" : "Téléphone"}
            </button>
          ))}
        </div>

        {mode === "email" ? (
          <form onSubmit={submitEmail} className="mt-5 flex flex-col gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="min-h-11 border border-cm-line px-3 text-[14px] outline-none focus:border-cm-ink"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mot de passe"
              className="min-h-11 border border-cm-line px-3 text-[14px] outline-none focus:border-cm-ink"
            />
            <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-50">
              {busy ? "Connexion…" : "Se connecter"}
            </button>
          </form>
        ) : (
          <form onSubmit={codeSent ? verifyPhone : startPhone} className="mt-5 flex flex-col gap-3">
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+27 71 000 0000"
              className="min-h-11 border border-cm-line px-3 text-[14px] outline-none focus:border-cm-ink"
            />
            {codeSent && (
              <input
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Code à 6 chiffres"
                className="min-h-11 border border-cm-line px-3 text-[14px] outline-none focus:border-cm-ink"
              />
            )}
            <button type="submit" disabled={busy} className="btn btn-primary w-full disabled:opacity-50">
              {busy ? "…" : codeSent ? "Valider le code" : "Recevoir un code"}
            </button>
            {devCode && (
              <p className="text-[12px] text-cm-ink-muted">
                Mode démonstration : votre code est <strong>{devCode}</strong>.
              </p>
            )}
          </form>
        )}

        {error && <p className="mt-3 text-[12px] text-cm-accent">{error}</p>}

        {(providers.google || providers.facebook || providers.tiktok) && (
          <div className="mt-6 border-t border-cm-line pt-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-cm-ink-muted">Ou continuer avec</p>
            <div className="mt-3 grid gap-2">
              {providers.google && (
                <a href={`${API_URL}/api/auth/oauth/google`} className="btn btn-outline w-full">
                  Continuer avec Google
                </a>
              )}
              {providers.facebook && (
                <a href={`${API_URL}/api/auth/oauth/facebook`} className="btn btn-outline w-full">
                  Continuer avec Facebook
                </a>
              )}
              {providers.tiktok && (
                <a href={`${API_URL}/api/auth/oauth/tiktok`} className="btn btn-outline w-full">
                  Continuer avec TikTok
                </a>
              )}
            </div>
          </div>
        )}

        <p className="mt-6 text-[11px] leading-relaxed text-cm-ink-muted">
          Compte administrateur défini par ADMIN_EMAIL / ADMIN_PASSWORD dans le serveur.
        </p>
      </div>
    </div>
  );
}

// --- Tableau de bord ---------------------------------------------------------------
function AdminShell({
  tab,
  setTab,
  onLogout,
}: {
  tab: "apercu" | "paniers" | "produits" | "categories";
  setTab: (t: "apercu" | "paniers" | "produits" | "categories") => void;
  onLogout: () => void;
}) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [me, setMe] = useState<{ name?: string; role: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ user: { name?: string; role: string } }>("/api/auth/me")
      .then((d) => setMe(d.user))
      .catch((e) => setError(e.message));
  }, []);

  const loadStats = useCallback(() => {
    apiFetch<Stats>("/api/admin/overview").then(setStats).catch((e) => setError(e.message));
  }, []);

  useEffect(loadStats, [loadStats]);

  const tabs = [
    ["apercu", "Aperçu"],
    ["paniers", "Paniers reçus"],
    ["produits", "Produits"],
    ["categories", "Catégories"],
  ] as const;

  return (
    <div className="container-cm py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cm-line pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cm-accent">Administration</p>
          <h1 className="mt-1 text-2xl md:text-3xl">Tableau de bord ChineMaxx</h1>
          <p className="mt-1 text-[12px] text-cm-ink-muted">
            {me?.name ? `${me.name} · ` : ""}
            {me?.role === "admin" ? "administrateur" : "compte connecté"} · API {API_URL}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="btn btn-outline text-[12px]">
            Voir le site
          </Link>
          <button type="button" onClick={onLogout} className="btn btn-outline text-[12px]">
            Se déconnecter
          </button>
        </div>
      </div>

      <nav className="mt-5 flex gap-2 overflow-x-auto">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-[3px] border px-4 py-2 text-[12px] font-bold uppercase tracking-wide ${
              tab === key ? "border-cm-ink bg-cm-ink text-white" : "border-cm-line text-cm-ink-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {error && <p className="mt-4 border border-cm-accent/40 bg-cm-accent/5 px-3 py-2 text-[12px] text-cm-accent">{error}</p>}

      <div className="mt-6">
        {tab === "apercu" && <Overview stats={stats} />}
        {tab === "paniers" && <Carts />}
        {tab === "produits" && <Products onChanged={loadStats} />}
        {tab === "categories" && <Categories onChanged={loadStats} />}
      </div>
    </div>
  );
}

function Overview({ stats }: { stats: Stats | null }) {
  if (!stats) return <p className="text-[13px] text-cm-ink-muted">Chargement des statistiques…</p>;
  const cards = [
    ["Paniers reçus", stats.carts],
    ["Paniers aujourd'hui", stats.cartsToday],
    ["Valeur cumulée", formatUsd(stats.revenueUsd)],
    ["Produits actifs", stats.products],
    ["Produits masqués", stats.productsInactive],
    ["Catégories", stats.categories],
    ["Comptes créés", stats.users],
  ] as const;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(([label, value]) => (
        <div key={label} className="border border-cm-line bg-white p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-cm-ink-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-cm-ink">{value}</p>
        </div>
      ))}
    </div>
  );
}

function Carts() {
  const [carts, setCarts] = useState<Cart[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    apiFetch<{ carts: Cart[] }>(`/api/admin/carts?q=${encodeURIComponent(q)}`)
      .then((d) => setCarts(d.carts))
      .catch(() => setCarts([]))
      .finally(() => setLoading(false));
  }, [q]);

  useEffect(load, [load]);

  const setStatus = async (id: number, status: string) => {
    await apiFetch(`/api/admin/carts/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher : référence, client, téléphone"
          className="min-h-10 flex-1 border border-cm-line px-3 text-[13px] outline-none focus:border-cm-ink"
        />
        <button type="button" onClick={load} className="btn btn-outline text-[12px]">
          Actualiser
        </button>
        <span className="text-[12px] text-cm-ink-muted">{carts.length} panier(s)</span>
      </div>

      {loading ? (
        <p className="mt-4 text-[13px] text-cm-ink-muted">Chargement…</p>
      ) : carts.length === 0 ? (
        <p className="mt-4 border border-dashed border-cm-line bg-white p-6 text-[13px] text-cm-ink-muted">
          Aucun panier reçu pour le moment. Chaque envoi WhatsApp depuis le site apparaîtra ici.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto border border-cm-line bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-[#f5f5f5] text-[11px] uppercase tracking-wide text-cm-ink-muted">
              <tr>
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3 text-right">Articles</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Reçu</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cm-line">
              {carts.map((c) => (
                <CartRow key={c.id} cart={c} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} onStatus={setStatus} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CartRow({
  cart,
  open,
  onToggle,
  onStatus,
}: {
  cart: Cart;
  open: boolean;
  onToggle: () => void;
  onStatus: (id: number, status: string) => void;
}) {
  return (
    <>
      <tr className="align-top">
        <td className="px-4 py-3 font-semibold text-cm-ink">{cart.ref}</td>
        <td className="px-4 py-3 text-cm-ink-muted">
          {cart.customer || "—"}
          {cart.phone ? <span className="block text-[11px]">{cart.phone}</span> : null}
        </td>
        <td className="px-4 py-3 text-right tabular-nums">{cart.units}</td>
        <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatUsd(cart.totalUsd)}</td>
        <td className="px-4 py-3">
          <select
            value={cart.status}
            onChange={(e) => onStatus(cart.id, e.target.value)}
            className="min-h-8 border border-cm-line bg-white px-2 text-[12px]"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </td>
        <td className="px-4 py-3 text-[12px] text-cm-ink-muted">{cart.createdAt}</td>
        <td className="px-4 py-3">
          <button type="button" onClick={onToggle} className="text-[12px] underline">
            {open ? "Masquer" : "Détail"}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-[#fafafa]">
          <td colSpan={7} className="px-4 py-3">
            <ul className="flex flex-col gap-2 text-[12px]">
              {cart.lines.map((l) => (
                <li key={l.productId} className="flex flex-wrap justify-between gap-2">
                  <span>
                    {l.name} <span className="text-cm-ink-muted">({l.productId})</span>
                  </span>
                  <span className="tabular-nums text-cm-ink-muted">
                    {l.quantity} × {formatUsd(l.unitPriceUsd)} = {formatUsd(l.subtotalUsd)}
                  </span>
                </li>
              ))}
            </ul>
          </td>
        </tr>
      )}
    </>
  );
}

function Products({ onChanged }: { onChanged: () => void }) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ id: "", nameFr: "", name: "", category: "", priceUsd: "", image: "" });
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    apiFetch<{ products: AdminProduct[] }>(`/api/admin/products?q=${encodeURIComponent(q)}`)
      .then((d) => setProducts(d.products))
      .catch(() => setProducts([]));
  }, [q]);

  useEffect(load, [load]);

  const toggle = async (p: AdminProduct) => {
    await apiFetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      body: JSON.stringify({ active: p.active !== 1 }),
    });
    load();
    onChanged();
  };

  const changePrice = async (p: AdminProduct) => {
    const value = window.prompt(`Nouveau prix USD pour ${p.id}`, String(p.priceUsd));
    if (value === null) return;
    await apiFetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      body: JSON.stringify({ priceUsd: Number(value) }),
    });
    load();
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      await apiFetch("/api/admin/products", { method: "POST", body: JSON.stringify(form) });
      setMessage("Produit ajouté.");
      setShowForm(false);
      setForm({ id: "", nameFr: "", name: "", category: "", priceUsd: "", image: "" });
      load();
      onChanged();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Ajout impossible");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher un produit (nom, référence)"
          className="min-h-10 flex-1 border border-cm-line px-3 text-[13px] outline-none focus:border-cm-ink"
        />
        <button type="button" onClick={() => setShowForm((v) => !v)} className="btn btn-primary text-[12px]">
          {showForm ? "Fermer" : "Ajouter un produit"}
        </button>
      </div>

      {message && <p className="mt-3 text-[12px] text-cm-ink-muted">{message}</p>}

      {showForm && (
        <form onSubmit={create} className="mt-4 grid gap-2 border border-cm-line bg-white p-4 sm:grid-cols-2">
          <input required value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="Référence (ex. DZDS-2000)" className="min-h-10 border border-cm-line px-3 text-[13px]" />
          <input required value={form.nameFr} onChange={(e) => setForm({ ...form, nameFr: e.target.value })} placeholder="Nom affiché en français" className="min-h-10 border border-cm-line px-3 text-[13px]" />
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nom d'origine (anglais)" className="min-h-10 border border-cm-line px-3 text-[13px]" />
          <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Catégorie (slug, ex. agricultural-machinery)" className="min-h-10 border border-cm-line px-3 text-[13px]" />
          <input required value={form.priceUsd} onChange={(e) => setForm({ ...form, priceUsd: e.target.value })} placeholder="Prix indicatif USD" className="min-h-10 border border-cm-line px-3 text-[13px]" />
          <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image (chemin dans /public)" className="min-h-10 border border-cm-line px-3 text-[13px]" />
          <button type="submit" className="btn btn-primary sm:col-span-2">
            Enregistrer le produit
          </button>
        </form>
      )}

      <div className="mt-4 overflow-x-auto border border-cm-line bg-white">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-[#f5f5f5] text-[11px] uppercase tracking-wide text-cm-ink-muted">
            <tr>
              <th className="px-3 py-3">Réf.</th>
              <th className="px-3 py-3">Produit</th>
              <th className="px-3 py-3">Catégorie</th>
              <th className="px-3 py-3 text-right">Prix</th>
              <th className="px-3 py-3 text-right">Visible</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-cm-line">
            {products.map((p) => (
              <tr key={p.id} className={p.active ? "" : "opacity-50"}>
                <td className="px-3 py-2 font-mono text-[11px]">{p.id}</td>
                <td className="px-3 py-2">{p.nameFr}</td>
                <td className="px-3 py-2 text-[12px] text-cm-ink-muted">{p.category}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatUsd(p.priceUsd)}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => toggle(p)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
                      p.active ? "bg-cm-ink text-white" : "border border-cm-line text-cm-ink-muted"
                    }`}
                  >
                    {p.active ? "Actif" : "Masqué"}
                  </button>
                </td>
                <td className="px-3 py-2 text-right">
                  <button type="button" onClick={() => changePrice(p)} className="text-[12px] underline">
                    Prix
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Categories({ onChanged }: { onChanged: () => void }) {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [label, setLabel] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(() => {
    apiFetch<{ categories: AdminCategory[] }>("/api/admin/categories")
      .then((d) => setCategories(d.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(load, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    try {
      await apiFetch("/api/admin/categories", { method: "POST", body: JSON.stringify({ label }) });
      setLabel("");
      load();
      onChanged();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Ajout impossible");
    }
  };

  const remove = async (slug: string) => {
    setMessage("");
    try {
      await apiFetch(`/api/admin/categories/${slug}`, { method: "DELETE" });
      load();
      onChanged();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Suppression impossible");
    }
  };

  return (
    <div>
      <form onSubmit={add} className="flex flex-wrap gap-2">
        <input
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Nouvelle catégorie (ex. Pièces détachées)"
          className="min-h-10 flex-1 border border-cm-line px-3 text-[13px] outline-none focus:border-cm-ink"
        />
        <button type="submit" className="btn btn-primary text-[12px]">
          Ajouter
        </button>
      </form>
      {message && <p className="mt-3 text-[12px] text-cm-accent">{message}</p>}

      <div className="mt-4 overflow-x-auto border border-cm-line bg-white">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-[#f5f5f5] text-[11px] uppercase tracking-wide text-cm-ink-muted">
            <tr>
              <th className="px-3 py-3">Catégorie</th>
              <th className="px-3 py-3">Identifiant</th>
              <th className="px-3 py-3 text-right">Produits</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-cm-line">
            {categories.map((c) => (
              <tr key={c.slug} className={c.parent ? "text-cm-ink-muted" : "font-semibold"}>
                <td className="px-3 py-2">{c.parent ? `— ${c.label}` : c.label}</td>
                <td className="px-3 py-2 font-mono text-[11px]">{c.slug}</td>
                <td className="px-3 py-2 text-right tabular-nums">{c.products}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => remove(c.slug)}
                    className="text-[12px] text-cm-ink-muted underline hover:text-cm-accent"
                  >
                    Retirer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-cm-ink-muted">
        Une catégorie ne peut être retirée que si aucun produit actif n&apos;y est rattaché.
      </p>
    </div>
  );
}
