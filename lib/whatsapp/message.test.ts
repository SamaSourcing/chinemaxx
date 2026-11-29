import { describe, expect, it } from "vitest";
import { buildMessage, buildTable, buildWhatsAppLink, DEFAULT_WHATSAPP_NUMBER, formatUsd } from "@/lib/whatsapp/message";

const lines = [
  { productId: "DZDS-504", name: "DZDS-504 tractor", quantity: 2, unitPriceUsd: 4500, subtotalUsd: 9000 },
];

describe("message WhatsApp", () => {
  it("affiche un tableau produit, quantité, prix unitaire et montant", () => {
    const table = buildTable(lines, 9000);
    expect(table).toContain("Produit");
    expect(table).toContain("Qté");
    expect(table).toContain("DZDS-504 tractor");
    expect(table).toContain(formatUsd(4500));
    expect(table).toContain(formatUsd(9000));
    expect(table).toContain("TOTAL");
    expect(table.startsWith("```")).toBe(true);
  });

  it("ajoute la mention d'estimation quand les prix ne sont pas confirmés", () => {
    const text = buildMessage(lines, 9000, () => "u", { estimatedPrices: true });
    expect(text).toContain("Prix estimés");
  });

  it("n'ajoute pas la mention quand les prix sont confirmés", () => {
    const text = buildMessage(lines, 9000, () => "u", { estimatedPrices: false });
    expect(text).not.toContain("Prix estimés");
  });

  it("tronque les noms trop longs pour garder le tableau aligné", () => {
    const long = [{ ...lines[0], name: "X".repeat(80) }];
    const row = buildTable(long, 9000).split("\n")[3];
    expect(row.length).toBeLessThan(60);
  });

  it("encode le texte dans le lien wa.me et utilise le numéro par défaut", () => {
    expect(buildWhatsAppLink("Bonjour & merci", DEFAULT_WHATSAPP_NUMBER)).toBe(
      "https://wa.me/8619824786223?text=Bonjour%20%26%20merci",
    );
  });
});
