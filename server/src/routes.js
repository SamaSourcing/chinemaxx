// Routes catalogue public + administration (produits, catégories, paniers reçus).
import express from "express";
import { db } from "./db.js";
import { requireAdmin } from "./auth.js";

export const api = express.Router();

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// --- Catalogue public --------------------------------------------------------------
api.get("/catalogue", (req, res) => {
  const products = db
    .prepare(
      `SELECT id, name, COALESCE(name_fr, name) AS nameFr, COALESCE(description_fr, description) AS description,
              category, subcategory, price_usd AS priceUsd, price_is_estimate AS priceIsEstimate, image
       FROM products WHERE active = 1 ORDER BY sort`,
    )
    .all();
  const categories = db
    .prepare("SELECT slug, label_fr AS label, parent, sort FROM categories WHERE active = 1 ORDER BY sort")
    .all();
  res.json({ updatedAt: new Date().toISOString(), products, categories });
});

// --- Paniers envoyés depuis WhatsApp -----------------------------------------------
api.post("/carts", (req, res) => {
  const { lines, totalUsd, message, customer, phone, ref } = req.body ?? {};
  if (!Array.isArray(lines) || lines.length === 0) return res.status(400).json({ error: "panier vide" });
  const items = lines.length;
  const units = lines.reduce((s, l) => s + Number(l.quantity ?? 0), 0);
  const total = Number(totalUsd ?? lines.reduce((s, l) => s + Number(l.subtotalUsd ?? 0), 0));
  const reference = ref ?? `CM-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(Math.random() * 9000 + 1000)}`;

  const insert = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO carts (ref, customer, phone, total_usd, units, items, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'recu')`,
      )
      .run(reference, customer ?? null, phone ?? null, total, units, items, message ?? null);
    const cartId = info.lastInsertRowid;
    const lineStmt = db.prepare(
      `INSERT INTO cart_lines (cart_id, product_id, name, quantity, unit_price_usd, subtotal_usd)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    for (const l of lines) {
      lineStmt.run(
        cartId,
        String(l.productId ?? ""),
        String(l.name ?? ""),
        Number(l.quantity ?? 1),
        Number(l.unitPriceUsd ?? 0),
        Number(l.subtotalUsd ?? 0),
      );
    }
    return cartId;
  });

  const id = insert();
  res.status(201).json({ id, ref: reference });
});

// --- Administration ---------------------------------------------------------------
api.get("/admin/overview", requireAdmin, (_req, res) => {
  const one = (sql) => db.prepare(sql).get().v;
  res.json({
    products: one("SELECT COUNT(*) v FROM products WHERE active = 1"),
    productsInactive: one("SELECT COUNT(*) v FROM products WHERE active = 0"),
    categories: one("SELECT COUNT(*) v FROM categories WHERE active = 1"),
    carts: one("SELECT COUNT(*) v FROM carts"),
    cartsToday: one("SELECT COUNT(*) v FROM carts WHERE date(created_at) = date('now')"),
    revenueUsd: one("SELECT COALESCE(SUM(total_usd),0) v FROM carts"),
    users: one("SELECT COUNT(*) v FROM users"),
  });
});

api.get("/admin/carts", requireAdmin, (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const status = String(req.query.status ?? "").trim();
  const where = [];
  const params = {};
  if (q) {
    where.push("(ref LIKE @q OR COALESCE(customer,'') LIKE @q OR COALESCE(phone,'') LIKE @q)");
    params.q = `%${q}%`;
  }
  if (status) {
    where.push("status = @status");
    params.status = status;
  }
  const carts = db
    .prepare(
      `SELECT * FROM carts ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 200`,
    )
    .all(params);
  const lineStmt = db.prepare("SELECT product_id AS productId, name, quantity, unit_price_usd AS unitPriceUsd, subtotal_usd AS subtotalUsd FROM cart_lines WHERE cart_id = ?");
  res.json({
    carts: carts.map((c) => ({
      id: c.id,
      ref: c.ref,
      customer: c.customer,
      phone: c.phone,
      totalUsd: c.total_usd,
      units: c.units,
      items: c.items,
      status: c.status,
      createdAt: c.created_at,
      lines: lineStmt.all(c.id),
    })),
  });
});

api.patch("/admin/carts/:id", requireAdmin, (req, res) => {
  const status = String(req.body?.status ?? "");
  if (!["recu", "en_cours", "devis_envoye", "clos"].includes(status)) {
    return res.status(400).json({ error: "statut inconnu" });
  }
  db.prepare("UPDATE carts SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ ok: true });
});

api.get("/admin/products", requireAdmin, (req, res) => {
  const q = String(req.query.q ?? "").trim();
  const rows = db
    .prepare(
      `SELECT id, name, COALESCE(name_fr, name) AS nameFr, category, subcategory,
              price_usd AS priceUsd, price_is_estimate AS priceIsEstimate, image, active, sort
       FROM products
       WHERE (@q = '' OR name LIKE @like OR COALESCE(name_fr,'') LIKE @like OR id LIKE @like)
       ORDER BY active DESC, sort LIMIT 400`,
    )
    .all({ q, like: `%${q}%` });
  res.json({ products: rows });
});

api.post("/admin/products", requireAdmin, (req, res) => {
  const b = req.body ?? {};
  if (!b.id || !b.name || !b.category) return res.status(400).json({ error: "id, nom et catégorie requis" });
  if (db.prepare("SELECT id FROM products WHERE id = ?").get(b.id)) {
    return res.status(409).json({ error: "cet identifiant existe déjà" });
  }
  db.prepare(
    `INSERT INTO products (id, name, name_fr, description, description_fr, category, subcategory,
                           price_usd, price_is_estimate, image, active, sort)
     VALUES (@id, @name, @name_fr, @description, @description_fr, @category, @subcategory,
             @price_usd, @price_is_estimate, @image, 1,
             (SELECT COALESCE(MAX(sort),0)+1 FROM products))`,
  ).run({
    id: b.id,
    name: b.name,
    name_fr: b.nameFr ?? null,
    description: b.description ?? null,
    description_fr: b.descriptionFr ?? null,
    category: b.category,
    subcategory: b.subcategory ?? null,
    price_usd: Number(b.priceUsd ?? 0),
    price_is_estimate: b.priceIsEstimate === false ? 0 : 1,
    image: b.image ?? `images/products/${b.id}.jpg`,
  });
  res.status(201).json({ ok: true });
});

api.patch("/admin/products/:id", requireAdmin, (req, res) => {
  const b = req.body ?? {};
  const fields = [];
  const params = { id: req.params.id };
  if (typeof b.active === "boolean") {
    fields.push("active = @active");
    params.active = b.active ? 1 : 0;
  }
  if (b.priceUsd !== undefined) {
    fields.push("price_usd = @price");
    params.price = Number(b.priceUsd);
  }
  if (b.nameFr !== undefined) {
    fields.push("name_fr = @nameFr");
    params.nameFr = b.nameFr;
  }
  if (!fields.length) return res.status(400).json({ error: "aucun champ à mettre à jour" });
  fields.push("updated_at = datetime('now')");
  db.prepare(`UPDATE products SET ${fields.join(", ")} WHERE id = @id`).run(params);
  res.json({ ok: true });
});

api.delete("/admin/products/:id", requireAdmin, (req, res) => {
  db.prepare("UPDATE products SET active = 0, updated_at = datetime('now') WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

api.get("/admin/categories", requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.slug, c.label_fr AS label, c.parent, c.sort, c.active,
              (SELECT COUNT(*) FROM products p WHERE p.category = c.slug AND p.active = 1) AS products
       FROM categories c ORDER BY c.parent IS NOT NULL, c.sort`,
    )
    .all();
  res.json({ categories: rows });
});

api.post("/admin/categories", requireAdmin, (req, res) => {
  const label = String(req.body?.label ?? "").trim();
  if (!label) return res.status(400).json({ error: "libellé requis" });
  const slug = req.body?.slug ? String(req.body.slug) : slugify(label);
  if (db.prepare("SELECT slug FROM categories WHERE slug = ?").get(slug)) {
    return res.status(409).json({ error: "cette catégorie existe déjà" });
  }
  db.prepare(
    `INSERT INTO categories (slug, label_fr, parent, sort, active)
     VALUES (?, ?, ?, (SELECT COALESCE(MAX(sort),0)+1 FROM categories), 1)`,
  ).run(slug, label, req.body?.parent ?? null);
  res.status(201).json({ slug });
});

api.delete("/admin/categories/:slug", requireAdmin, (req, res) => {
  const count = db
    .prepare("SELECT COUNT(*) v FROM products WHERE category = ? AND active = 1")
    .get(req.params.slug).v;
  if (count > 0) return res.status(409).json({ error: `${count} produit(s) encore rattaché(s)` });
  db.prepare("UPDATE categories SET active = 0 WHERE slug = ?").run(req.params.slug);
  res.json({ ok: true });
});
