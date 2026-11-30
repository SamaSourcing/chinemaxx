// Import du fichier Excel de travail (onglet « Produits ») vers SQLite.
// Usage : node src/import.js chemin/vers/catalogue.xlsx [--dry]
// Les lignes existantes sont mises à jour, les nouvelles références sont créées.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const XLSX = require("xlsx");
import { db } from "./db.js";

const dry = process.argv.includes("--dry");
const file = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!file) {
  console.error("Usage : node src/import.js <fichier.xlsx> [--dry]");
  process.exit(1);
}

const slugify = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const wb = XLSX.readFile(file, { cellDates: false });
const sheetName = wb.SheetNames.find((n) => n.toLowerCase().includes("produit")) ?? wb.SheetNames[0];
const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: "", raw: false });
if (rows.length === 0) {
  console.error(`Aucune ligne dans l'onglet « ${sheetName} ».`);
  process.exit(1);
}

// Normalise les entêtes (accents, casse, ponctuation) pour rester tolérant aux retouches.
const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const pick = (row, ...keys) => {
  const map = new Map(Object.entries(row).map(([k, v]) => [norm(k), v]));
  for (const k of keys) {
    const v = map.get(norm(k));
    if (v !== undefined && String(v).trim() !== "") return String(v).trim();
  }
  return "";
};

const categories = db.prepare("SELECT slug, label_fr, parent FROM categories").all();
const byLabel = new Map(categories.map((c) => [norm(c.label_fr), c]));

function resolveCategory(label, parentSlug = null) {
  if (!label) return null;
  const found = byLabel.get(norm(label));
  if (found) return found;
  const slug = parentSlug ? `${parentSlug}--${slugify(label)}` : slugify(label);
  if (!dry) {
    db.prepare(
      `INSERT INTO categories (slug, label_fr, parent, sort, active)
       VALUES (?, ?, ?, (SELECT COALESCE(MAX(sort),0)+1 FROM categories), 1)
       ON CONFLICT(slug) DO NOTHING`,
    ).run(slug, label, parentSlug);
  }
  const created = { slug, label_fr: label, parent: parentSlug };
  byLabel.set(norm(label), created);
  return created;
}

const upsert = db.prepare(`
  INSERT INTO products (id, name, name_fr, description, description_fr, category, subcategory,
                        price_usd, price_is_estimate, image, active, sort)
  VALUES (@id, @name, @name_fr, @description, @description_fr, @category, @subcategory,
          @price_usd, @price_is_estimate, @image, @active,
          (SELECT COALESCE(MAX(sort),0)+1 FROM products))
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    name_fr = excluded.name_fr,
    description_fr = excluded.description_fr,
    category = excluded.category,
    subcategory = excluded.subcategory,
    price_usd = excluded.price_usd,
    price_is_estimate = excluded.price_is_estimate,
    image = excluded.image,
    active = excluded.active,
    updated_at = datetime('now')
`);

const exists = db.prepare("SELECT id FROM products WHERE id = ?");
let created = 0;
let updated = 0;
let skipped = 0;
const problems = [];

const run = db.transaction(() => {
  rows.forEach((row, index) => {
    const id = pick(row, "Réf.", "Ref", "Reference", "ID", "Identifiant");
    const nameFr = pick(row, "Nom affiché (FR)", "Nom affiche FR", "Nom FR", "Nom");
    const nameOriginal = pick(row, "Nom d'origine", "Nom original", "Nom anglais") || nameFr;
    if (!id || !nameFr) {
      skipped += 1;
      return;
    }
    const familyLabel = pick(row, "Famille", "Categorie", "Catégorie");
    const family = resolveCategory(familyLabel);
    if (!family) {
      problems.push(`ligne ${index + 2} (${id}) : famille manquante`);
      skipped += 1;
      return;
    }
    const subLabel = pick(row, "Sous-famille", "Sous famille");
    const sub = subLabel ? resolveCategory(subLabel, family.slug) : null;

    const priceRaw = pick(row, "Prix USD", "Prix", "Price").replace(/[^\d.,-]/g, "").replace(",", ".");
    const price = Number(priceRaw || 0);
    if (priceRaw && Number.isNaN(price)) problems.push(`ligne ${index + 2} (${id}) : prix illisible « ${priceRaw} »`);

    const estimate = norm(pick(row, "Prix estimé ?", "Prix estime")) === "non" ? 0 : 1;
    const status = norm(pick(row, "Statut", "Statuts")) === "masque" ? 0 : 1;
    const imageRaw = pick(row, "Image", "Photo");
    const image = imageRaw ? (imageRaw.startsWith("images/") ? imageRaw : `images/${imageRaw.replace(/^\/+/, "")}`) : `images/products/${id}.jpg`;

    const payload = {
      id,
      name: nameOriginal,
      name_fr: nameFr,
      description: null,
      description_fr: pick(row, "Description (FR)", "Description FR", "Description") || null,
      category: family.slug,
      subcategory: sub?.slug ?? null,
      price_usd: Number.isNaN(price) ? 0 : price,
      price_is_estimate: estimate,
      image,
      active: status,
    };
    const already = Boolean(exists.get(id));
    if (!dry) upsert.run(payload);
    if (already) updated += 1;
    else created += 1;
  });
});

run();

console.log(
  `${dry ? "[simulation] " : ""}${updated} ligne(s) mise(s) à jour, ${created} création(s), ${skipped} ignorée(s) sur ${rows.length}.`,
);
if (problems.length) {
  console.log("Points à vérifier :");
  for (const p of problems.slice(0, 20)) console.log(" -", p);
  if (problems.length > 20) console.log(` - … et ${problems.length - 20} autre(s)`);
}
if (!dry) {
  const total = db.prepare("SELECT COUNT(*) c FROM products WHERE active = 1").get().c;
  console.log(`Catalogue actif : ${total} produits.`);
  fs.writeFileSync(
    path.join(process.cwd(), "data", `import-${new Date().toISOString().slice(0, 10)}.log`),
    `import ${file} — ${new Date().toISOString()}\n${updated} mises à jour, ${created} créations, ${skipped} ignorées\n${problems.join("\n")}\n`,
  );
}
