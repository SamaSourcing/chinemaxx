// Message WhatsApp : lisible tel quel sur mobile, avec lien direct vers chaque fiche produit.
// WhatsApp n'accepte que du texte dans un lien wa.me : le tableau est donc envoyé en bloc
// monospace (```), et l'image du panier est partagée séparément (Web Share API).

import { BASE_PATH } from "@/lib/asset";
import type { PricedLine } from "@/lib/cart/cart";

export const DEFAULT_WHATSAPP_NUMBER = "8619824786223";
// Origine publique du site : sert aux liens produits dans les messages générés côté serveur.
export const SITE_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL ?? "https://samasourcing.github.io";

const NAME_WIDTH = 26;
const MONEY_WIDTH = 13;

export function getWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? DEFAULT_WHATSAPP_NUMBER;
  return raw.replace(/\D/g, "") || DEFAULT_WHATSAPP_NUMBER;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "USD" }).format(amount);
}

// Version courte pour le tableau : « 4 500 $ » (les centimes sont inutiles en devis).
export function formatUsdShort(amount: number): string {
  const rounded = Math.round(amount);
  const value = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(rounded);
  return `${value.replace(/\u202f|\u00a0/g, " ")} $`;
}

function pad(text: string, width: number, align: "left" | "right" = "left"): string {
  const t = text.length > width ? text.slice(0, width - 1) + "…" : text;
  return align === "left" ? t.padEnd(width) : t.padStart(width);
}

// Lien absolu vers la fiche produit : le destinataire clique et arrive sur le produit.
export function productUrl(origin: string, productId: string): string {
  const base = origin.replace(/\/$/, "");
  return `${base}${BASE_PATH}/produit/${encodeURIComponent(productId)}/`;
}

export function cartUrl(origin: string): string {
  return `${origin.replace(/\/$/, "")}${BASE_PATH}/panier/`;
}

// Tableau aligné (bloc monospace) : n°, produit, quantité, prix unitaire, total ligne.
export function buildTable(lines: PricedLine[], totalUsd: number): string {
  const header = [
    pad("#", 2, "right"),
    pad("Produit", NAME_WIDTH),
    pad("Qté", 4, "right"),
    pad("Prix unit.", MONEY_WIDTH, "right"),
    pad("Total", MONEY_WIDTH, "right"),
  ].join(" ");
  const rule = "-".repeat(header.length);
  const rows = lines.map((l, i) =>
    [
      pad(String(i + 1), 2, "right"),
      pad(l.name, NAME_WIDTH),
      pad(String(l.quantity), 4, "right"),
      pad(formatUsdShort(l.unitPriceUsd), MONEY_WIDTH, "right"),
      pad(formatUsdShort(l.subtotalUsd), MONEY_WIDTH, "right"),
    ].join(" "),
  );
  const total = [
    pad("", 2, "right"),
    pad("TOTAL", NAME_WIDTH),
    pad(String(lines.reduce((s, l) => s + l.quantity, 0)), 4, "right"),
    pad("", MONEY_WIDTH, "right"),
    pad(formatUsdShort(totalUsd), MONEY_WIDTH, "right"),
  ].join(" ");
  return ["```", header, rule, ...rows, rule, total, "```"].join("\n");
}

// Détail par produit : nom, quantité, prix, puis le lien cliquable vers la fiche.
export function buildLinesDetail(lines: PricedLine[], origin: string): string {
  return lines
    .map((l, i) => {
      const head = `${i + 1}. ${l.name}`;
      const facts = `   Quantité : ${l.quantity} · ${formatUsdShort(l.unitPriceUsd)} / unité · total ${formatUsdShort(l.subtotalUsd)}`;
      const link = `   Fiche produit : ${productUrl(origin, l.productId)}`;
      return [head, facts, link].join("\n");
    })
    .join("\n\n");
}

export type MessageOptions = {
  origin: string;
  estimatedPrices?: boolean;
  senderName?: string;
};

// Message complet : en-tête, tableau, détail avec liens, total, mention prix.
export function buildMessage(lines: PricedLine[], totalUsd: number, options: MessageOptions): string {
  const { origin, estimatedPrices = false, senderName } = options;
  const units = lines.reduce((s, l) => s + l.quantity, 0);
  const intro = ["Bonjour ChineMaxx 👋", "Je souhaite un devis pour la sélection suivante."];
  if (senderName) intro.push(`Demandeur : ${senderName}`);

  const summary = `*${lines.length} référence${lines.length > 1 ? "s" : ""} · ${units} unité${units > 1 ? "s" : ""}*`;
  const detailTitle = lines.length === 1 ? "*DÉTAIL*" : "*DÉTAIL ET LIENS DES FICHES*";
  const footer = [
    `*TOTAL : ${formatUsdShort(totalUsd)}*`,
    estimatedPrices ? "_Prix indicatifs : le tarif final est confirmé au devis._" : null,
    `Panier : ${cartUrl(origin)}`,
    "Merci !",
  ].filter((x): x is string => !!x);

  return [
    ...intro,
    "",
    summary,
    "",
    buildTable(lines, totalUsd),
    "",
    detailTitle,
    buildLinesDetail(lines, origin),
    "",
    ...footer,
  ].join("\n");
}

export function buildWhatsAppLink(text: string, number = getWhatsAppNumber()): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
