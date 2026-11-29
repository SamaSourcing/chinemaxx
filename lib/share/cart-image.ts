"use client";
// Génère une image récapitulative du panier (type « capture » premium) à partager sur WhatsApp.
// 100 % canvas, aucune dépendance : même origine, donc exportable sans canvas « tainted ».

import type { PricedLine } from "@/lib/cart/cart";
import { formatUsdShort } from "@/lib/whatsapp/message";

const W = 1080;
const PAD = 64;
const RED = "#c4151c";
const INK = "#191919";
const MUTED = "#4c5154";
const LINE = "#e3e3e3";

type Args = {
  lines: PricedLine[];
  totalUsd: number;
  label: string;
  thumbUrl?: string;
  estimatedPrices?: boolean;
  siteLabel: string;
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderCartImage({
  lines,
  totalUsd,
  label,
  thumbUrl,
  estimatedPrices,
  siteLabel,
}: Args): Promise<Blob | null> {
  if (typeof document === "undefined") return null;

  const thumb = thumbUrl ? await loadImage(thumbUrl) : null;
  const rowH = 92;
  const tableH = 96 + lines.length * rowH;
  const H = 210 + (thumb ? 300 : 0) + tableH + 190;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Fond
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Bandeau rouge + marque
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, W, 120);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 44px 'Helvetica Neue', Arial, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("ChineMaxx", PAD, 60);
  ctx.font = "500 24px 'Helvetica Neue', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("MATÉRIEL INDUSTRIEL · CHINE", W - PAD, 62);
  ctx.textAlign = "left";

  let y = 180;
  ctx.fillStyle = INK;
  ctx.font = "bold 52px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText("DEVIS — MA LISTE", PAD, y);
  y += 52;

  ctx.fillStyle = MUTED;
  ctx.font = "400 26px 'Helvetica Neue', Arial, sans-serif";
  const units = lines.reduce((s, l) => s + l.quantity, 0);
  ctx.fillText(`${lines.length} référence${lines.length > 1 ? "s" : ""} · ${units} unité${units > 1 ? "s" : ""} · ${label}`, PAD, y);
  y += 46;

  // Visuel du premier produit du panier
  if (thumb) {
    const boxW = W - PAD * 2;
    const boxH = 260;
    ctx.fillStyle = "#f5f5f5";
    roundRect(ctx, PAD, y, boxW, boxH, 12);
    ctx.fill();
    ctx.save();
    roundRect(ctx, PAD, y, boxW, boxH, 12);
    ctx.clip();
    const ratio = Math.min(boxW / thumb.width, boxH / thumb.height);
    const dw = thumb.width * ratio;
    const dh = thumb.height * ratio;
    ctx.drawImage(thumb, PAD + (boxW - dw) / 2, y + (boxH - dh) / 2, dw, dh);
    ctx.restore();
    y += boxH + 34;
  }

  // Tableau
  const colQty = W - PAD - 340;
  const colUnit = W - PAD - 230;
  const colTotal = W - PAD;

  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(PAD, y, W - PAD * 2, 56);
  ctx.fillStyle = MUTED;
  ctx.font = "bold 22px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText("PRODUIT", PAD + 20, y + 29);
  ctx.textAlign = "right";
  ctx.fillText("QTÉ", colQty, y + 29);
  ctx.fillText("PRIX UNIT.", colUnit, y + 29);
  ctx.fillText("TOTAL", colTotal, y + 29);
  ctx.textAlign = "left";
  y += 56;

  lines.forEach((l, i) => {
    if (i % 2 === 1) {
      ctx.fillStyle = "#fafafa";
      ctx.fillRect(PAD, y, W - PAD * 2, rowH);
    }
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.moveTo(PAD, y + rowH);
    ctx.lineTo(W - PAD, y + rowH);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = "600 27px 'Helvetica Neue', Arial, sans-serif";
    const name = l.name.length > 42 ? l.name.slice(0, 41) + "…" : l.name;
    ctx.fillText(name, PAD + 20, y + rowH / 2 - 10);
    ctx.fillStyle = MUTED;
    ctx.font = "400 20px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText(`Réf. ${l.productId}`, PAD + 20, y + rowH / 2 + 20);

    ctx.textAlign = "right";
    ctx.fillStyle = INK;
    ctx.font = "600 26px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText(String(l.quantity), colQty, y + rowH / 2);
    ctx.font = "400 25px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText(formatUsdShort(l.unitPriceUsd), colUnit, y + rowH / 2);
    ctx.font = "700 26px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText(formatUsdShort(l.subtotalUsd), colTotal, y + rowH / 2);
    ctx.textAlign = "left";
    y += rowH;
  });

  // Total
  y += 18;
  ctx.fillStyle = INK;
  roundRect(ctx, PAD, y, W - PAD * 2, 96, 10);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText("TOTAL GÉNÉRAL", PAD + 28, y + 48);
  ctx.textAlign = "right";
  ctx.font = "bold 40px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText(formatUsdShort(totalUsd), W - PAD - 28, y + 48);
  ctx.textAlign = "left";
  y += 126;

  // Pied
  if (estimatedPrices) {
    ctx.fillStyle = MUTED;
    ctx.font = "400 22px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText("Prix indicatifs — confirmés au devis.", PAD, y);
    y += 34;
  }
  ctx.fillStyle = MUTED;
  ctx.font = "400 22px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText(siteLabel, PAD, y);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png", 0.95));
}

// Partage : image + texte quand le navigateur le permet (WhatsApp mobile), sinon lien wa.me.
export async function shareCart(opts: {
  text: string;
  link: string;
  image?: Blob | null;
  fileName?: string;
}): Promise<"shared" | "text-shared" | "opened"> {
  const { text, link, image, fileName = "chinemaxx-liste.png" } = opts;
  const nav = navigator as Navigator & {
    canShare?: (data?: unknown) => boolean;
    share?: (data: unknown) => Promise<void>;
  };

  if (image && nav.share && nav.canShare) {
    const file = new File([image], fileName, { type: "image/png" });
    if (nav.canShare({ files: [file] })) {
      try {
        await nav.share({ files: [file], text });
        return "shared";
      } catch {
        // partage annulé : on retombe sur le lien texte
      }
    }
  }
  window.open(link, "_blank", "noopener,noreferrer");
  return "opened";
}
