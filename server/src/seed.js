// Importe le catalogue statique (data/catalogues + data/i18n) dans SQLite.
// Idempotent : relançable sans dupliquer, les produits existants sont mis à jour.
import fs from "node:fs";
import path from "node:path";
import { db } from "./db.js";

const ROOT = path.resolve(process.cwd(), "..");

function parseMap(file, exportName) {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  const block = src.slice(src.indexOf(exportName));
  const body = block.slice(block.indexOf("{") + 1, block.indexOf("};"));
  const out = {};
  for (const m of body.matchAll(/"?([^",\n]+)"?\s*:\s*"([^"]*)"/g)) {
    out[m[1].trim()] = m[2];
  }
  return out;
}

const CATEGORY_FR = parseMap("lib/category-labels.ts", "CATEGORY_LABELS");
const SUB_FR = parseMap("lib/category-labels.ts", "SUBCATEGORY_LABELS");

const catalogue = JSON.parse(fs.readFileSync(path.join(ROOT, "data/catalogues/deshang.json"), "utf8"));
const fr = JSON.parse(fs.readFileSync(path.join(ROOT, "data/i18n/fr.json"), "utf8"));

const upsertCategory = db.prepare(`
  INSERT INTO categories (slug, label_fr, parent, sort, active) VALUES (@slug, @label_fr, @parent, @sort, 1)
  ON CONFLICT(slug) DO UPDATE SET label_fr = excluded.label_fr, parent = excluded.parent
`);

const upsertProduct = db.prepare(`
  INSERT INTO products (id, name, name_fr, description, description_fr, category, subcategory,
                        price_usd, price_is_estimate, image, active, sort)
  VALUES (@id, @name, @name_fr, @description, @description_fr, @category, @subcategory,
          @price_usd, @price_is_estimate, @image, 1, @sort)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name, name_fr = excluded.name_fr, description = excluded.description,
    description_fr = excluded.description_fr, category = excluded.category,
    subcategory = excluded.subcategory, price_usd = excluded.price_usd,
    price_is_estimate = excluded.price_is_estimate, image = excluded.image,
    updated_at = datetime('now')
`);

const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const run = db.transaction(() => {
  let sort = 0;
  const families = new Set();
  for (const p of catalogue.products) {
    families.add(p.category);
    if (p.subcategory) {
      upsertCategory.run({
        slug: `${slug(p.category)}--${slug(p.subcategory)}`,
        label_fr: SUB_FR[p.subcategory] ?? p.subcategory,
        parent: slug(p.category),
        sort: sort++,
      });
    }
  }
  let fs2 = 0;
  for (const c of families) {
    upsertCategory.run({ slug: slug(c), label_fr: CATEGORY_FR[c] ?? c, parent: null, sort: fs2++ });
  }
  catalogue.products.forEach((p, i) => {
    const t = fr[p.id] ?? {};
    upsertProduct.run({
      id: p.id,
      name: p.name,
      name_fr: t.name ?? null,
      description: p.description ?? null,
      description_fr: t.description ?? null,
      category: slug(p.category),
      subcategory: p.subcategory ? `${slug(p.category)}--${slug(p.subcategory)}` : null,
      price_usd: p.priceUsd ?? 0,
      price_is_estimate: p.priceIsEstimate ? 1 : 0,
      image: `images/products/${p.id}.jpg`,
      sort: i,
    });
  });
});

run();
console.log(`Seed terminé : ${catalogue.products.length} produits, ${db.prepare("SELECT COUNT(*) c FROM categories").get().c} catégories.`);
