import { describe, expect, it } from "vitest";
import {
  buildMessage,
  buildTable,
  buildWhatsAppLink,
  DEFAULT_WHATSAPP_NUMBER,
  productUrl,
} from "@/lib/whatsapp/message";

const lines = [
  { productId: "DZDS-504", name: "DZDS-504 tractor", quantity: 2, unitPriceUsd: 4500, subtotalUsd: 9000 },
];
const origin = "https://samasourcing.github.io";

describe("message WhatsApp", () => {
  it("affiche un tableau produit, quantité, prix unitaire et montant", () => {
    const table = buildTable(lines, 9000);
    expect(table).toContain("Produit");
    expect(table).toContain("Qté");
    expect(table).toContain("DZDS-504 tractor");
    expect(table).toContain("4 500 $");
    expect(table).toContain("9 000 $");
    expect(table).toContain("TOTAL");
    expect(table.startsWith("```")).toBe(true);
    expect(table.trimEnd().endsWith("```")).toBe(true);
  });

  it("ajoute la mention d'estimation quand les prix ne sont pas confirmés", () => {
    const text = buildMessage(lines, 9000, { origin, estimatedPrices: true });
    expect(text).toContain("Prix indicatifs");
  });

  it("n'ajoute pas la mention quand les prix sont confirmés", () => {
    const text = buildMessage(lines, 9000, { origin, estimatedPrices: false });
    expect(text).not.toContain("Prix indicatifs");
  });

  it("tronque les noms trop longs pour garder le tableau aligné", () => {
    const long = [{ ...lines[0], name: "X".repeat(80) }];
    const row = buildTable(long, 9000).split("\n")[3];
    expect(row.length).toBeLessThan(90);
  });

  it("ajoute le lien direct vers chaque fiche produit", () => {
    const text = buildMessage(lines, 9000, { origin });
    expect(text).toContain(productUrl(origin, "DZDS-504"));
    expect(productUrl(origin, "DZDS-504")).toContain("https://samasourcing.github.io");
    expect(productUrl(origin, "DZDS-504")).toContain("/produit/DZDS-504/");
    expect(text).toContain("Fiche produit :");
  });

  it("affiche quantité, prix unitaire et total pour chaque ligne", () => {
    const text = buildMessage(lines, 9000, { origin });
    expect(text).toContain("Quantité : 2");
    expect(text).toContain("4 500 $");
  });

  it("encode le texte dans le lien wa.me et utilise le numéro par défaut", () => {
    expect(buildWhatsAppLink("Bonjour & merci", DEFAULT_WHATSAPP_NUMBER)).toBe(
      "https://wa.me/8619824786223?text=Bonjour%20%26%20merci",
    );
  });
});
