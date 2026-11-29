// Génération du message WhatsApp et du lien wa.me.
// Le numéro de réception vient de la variable publique NEXT_PUBLIC_WHATSAPP_NUMBER
// (chiffres uniquement, indicatif pays inclus). Par défaut : le numéro de sama-site.

import type { PricedLine } from "@/lib/cart/cart";

export const DEFAULT_WHATSAPP_NUMBER = "8619824786223";
const NAME_WIDTH = 24;
const MONEY_WIDTH = 14;

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP_NUMBER;
  return raw.replace(/\D/g, "") || DEFAULT_WHATSAPP_NUMBER;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "USD" }).format(amount);
}

function pad(text: string, width: number, align: "left" | "right" = "left"): string {
  const t = text.length > width ? text.slice(0, width - 1) + "…" : text;
  return align === "left" ? t.padEnd(width) : t.padStart(width);
}

// Tableau lisible dans WhatsApp : bloc à espacement fixe (```), une ligne par produit,
// puis le total. Colonnes : produit, quantité, prix unitaire, sous-total.
export function buildTable(lines: PricedLine[], totalUsd: number): string {
  const header = `${pad("Produit", NAME_WIDTH)} ${pad("Qté", 4, "right")} ${pad("P.U.", MONEY_WIDTH, "right")} ${pad("Montant", MONEY_WIDTH, "right")}`;
  const rule = "-".repeat(header.length);
  const rows = lines.map(
    (l) =>
      `${pad(l.name, NAME_WIDTH)} ${pad(String(l.quantity), 4, "right")} ${pad(formatUsd(l.unitPriceUsd), MONEY_WIDTH, "right")} ${pad(formatUsd(l.subtotalUsd), MONEY_WIDTH, "right")}`,
  );
  const total = `${pad("TOTAL", NAME_WIDTH + 1 + 4 + 1 + MONEY_WIDTH)} ${pad(formatUsd(totalUsd), MONEY_WIDTH, "right")}`;
  return ["```", header, rule, ...rows, rule, total, "```"].join("\n");
}

// Message complet : en-tête, tableau, mention d'estimation si besoin.
export function buildMessage(
  lines: PricedLine[],
  totalUsd: number,
  _imageUrlFor: (productId: string) => string,
  options: { estimatedPrices: boolean },
): string {
  const header = "Bonjour, je souhaite un devis pour la sélection suivante :";
  const note = options.estimatedPrices ? "Prix estimés : notre équipe confirme le tarif final." : null;
  return [header, "", buildTable(lines, totalUsd), note].filter((x) => x !== null).join("\n");
}

export function buildWhatsAppLink(text: string, number = getWhatsAppNumber()): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
