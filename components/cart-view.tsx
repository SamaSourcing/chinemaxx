"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/store";
import { getProductById } from "@/lib/catalogue";
import { priceLines } from "@/lib/cart/cart";
import { buildMessage, buildWhatsAppLink, formatUsd } from "@/lib/whatsapp/message";
import { renderCartImage, shareCart } from "@/lib/share/cart-image";
import { logCartSent } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

// Liste (panier), favoris et prévisualisation du message WhatsApp.
export function CartView() {
  const { cart, setQty, remove, toggleWish, moveWishToCart, clear } = useCart();
  const [sent, setSent] = useState<"image" | "lien" | "copie" | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const priced = useMemo(
    () =>
      priceLines(cart, (id) => {
        const p = getProductById(id);
        return p ? { name: p.name, priceUsd: p.priceUsd } : undefined;
      }),
    [cart],
  );
  const estimatedPrices = priced.lines.some((l) => getProductById(l.productId)?.priceIsEstimate);
  const message = useMemo(
    () =>
      buildMessage(priced.lines, priced.totalUsd, { origin, estimatedPrices }),
    [priced, origin, estimatedPrices],
  );
  const waLink = buildWhatsAppLink(message);

  const wishProducts = cart.wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <>
      <div className="border-b border-cm-line bg-[#f5f5f5]">
        <div className="container-cm py-10 md:py-12">
          <nav aria-label="Fil d'Ariane" className="text-[12px] text-cm-ink-muted">
            <Link href="/" className="hover:text-cm-accent">Accueil</Link>
            <span className="mx-2 text-cm-line">/</span>
            <span className="text-cm-ink">Ma liste</span>
          </nav>
          <h1 className="mt-3 text-3xl md:text-[40px]">Ma liste</h1>
          <p className="mt-3 max-w-2xl text-[14px] text-cm-ink-muted">
            Ajoutez vos références, ajustez les quantités, puis envoyez la liste à notre équipe sur WhatsApp.
            Aucun paiement en ligne.
          </p>
        </div>
      </div>

      <div className="container-cm grid gap-8 py-10 lg:grid-cols-[1fr_360px] lg:py-14">
        <section aria-labelledby="titre-liste" className="flex flex-col gap-4">
          {priced.lines.length === 0 ? (
            <div className="border border-dashed border-cm-line bg-white p-10 text-center">
              <p className="text-[16px] font-bold text-cm-ink">Votre liste est vide.</p>
              <p className="mt-1 text-[13px] text-cm-ink-muted">Ajoutez des produits depuis le catalogue.</p>
              <Link href="/catalogue/" className="btn btn-primary mt-5">
                Voir le catalogue
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-cm-line border border-cm-line bg-white">
              {priced.lines.map((line) => {
                const product = getProductById(line.productId);
                return (
                  <li key={line.productId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="flex flex-1 items-center gap-4">
                      <div className="size-16 shrink-0 overflow-hidden border border-cm-line bg-cm-panel">
                        {product?.images[0] ? (
                          <img src={product.images[0]} alt="" className="size-full object-cover" loading="lazy" />
                        ) : null}
                      </div>
                      <div>
                        <Link
                          href={`/produit/${line.productId}/`}
                          className="text-[14px] font-bold text-cm-ink hover:text-cm-accent"
                        >
                          {line.name}
                        </Link>
                        <p className="mt-0.5 text-[12px] text-cm-ink-muted">
                          {formatUsd(line.unitPriceUsd)} / unité · sous-total {formatUsd(line.subtotalUsd)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Diminuer la quantité de ${line.name}`}
                        onClick={() => setQty(line.productId, line.quantity - 1)}
                        className="grid size-10 place-items-center border border-cm-line text-cm-ink hover:border-cm-ink"
                      >
                        −
                      </button>
                      <span className="w-10 text-center text-[14px] font-bold tabular-nums text-cm-ink" aria-live="polite">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Augmenter la quantité de ${line.name}`}
                        onClick={() => setQty(line.productId, line.quantity + 1)}
                        className="grid size-10 place-items-center border border-cm-line text-cm-ink hover:border-cm-ink"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(line.productId)}
                        className="ml-2 min-h-10 px-2 text-[12px] text-cm-ink-muted underline hover:text-cm-accent"
                      >
                        Retirer
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {wishProducts.length > 0 && (
            <section aria-labelledby="titre-favoris" className="mt-4 flex flex-col gap-3">
              <h2 id="titre-favoris" className="text-lg">Favoris</h2>
              <ul className="divide-y divide-cm-line border border-cm-line bg-white">
                {wishProducts.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 p-4">
                    <span className="flex-1 text-[14px] font-medium text-cm-ink">{p.name}</span>
                    <button
                      type="button"
                      onClick={() => moveWishToCart(p.id)}
                      className="min-h-10 px-3 text-[12px] font-bold uppercase tracking-wide text-cm-accent"
                    >
                      Ajouter à ma liste
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWish(p.id)}
                      className="min-h-10 px-2 text-[12px] text-cm-ink-muted underline"
                    >
                      Retirer
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>

        <aside
          aria-labelledby="titre-envoi"
          className="h-fit border border-cm-line bg-white p-5 lg:sticky lg:top-32"
        >
          <h2 id="titre-envoi" className="text-lg">Envoyer à notre équipe</h2>

          <div className="mt-4 flex items-baseline justify-between border-b border-cm-line pb-4">
            <span className="text-[13px] text-cm-ink-muted">Total général</span>
            <span className="text-[26px] font-bold tabular-nums text-cm-ink">{formatUsd(priced.totalUsd)}</span>
          </div>

          {estimatedPrices && (
            <p className="mt-3 text-[12px] leading-relaxed text-cm-ink-muted">
              Prix estimés : notre équipe confirme le tarif final.
            </p>
          )}

          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            aria-expanded={showPreview}
            disabled={priced.lines.length === 0}
            className="btn btn-outline mt-4 w-full disabled:opacity-50"
          >
            {showPreview ? "Masquer le message" : "Prévisualiser le message"}
          </button>

          {showPreview && (
            <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap border border-cm-line bg-[#f5f5f5] p-3 text-[12px] leading-relaxed text-cm-ink">
              {message}
            </pre>
          )}

          <button
            type="button"
            disabled={priced.lines.length === 0 || busy}
            onClick={async () => {
              setBusy(true);
              try {
                const blob = await renderCartImage({
                  lines: priced.lines,
                  totalUsd: priced.totalUsd,
                  label: "ChineMaxx",
                  thumbUrl: priced.lines[0] ? getProductById(priced.lines[0].productId)?.images[0] : undefined,
                  estimatedPrices,
                  siteLabel: `${origin}/chinemaxx/`,
                });
                const how = await shareCart({ text: message, link: waLink, image: blob });
                setSent(how === "shared" ? "image" : "lien");
                void logCartSent({ lines: priced.lines, totalUsd: priced.totalUsd, message });
                clear();
              } finally {
                setBusy(false);
              }
            }}
            className={`btn btn-wa mt-3 w-full disabled:opacity-50 ${priced.lines.length === 0 ? "pointer-events-none opacity-50" : ""}`}
          >
            {busy ? "Préparation…" : "Envoyer sur WhatsApp"}
          </button>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={priced.lines.length === 0}
              onClick={async () => {
                const blob = await renderCartImage({
                  lines: priced.lines,
                  totalUsd: priced.totalUsd,
                  label: "ChineMaxx",
                  thumbUrl: priced.lines[0] ? getProductById(priced.lines[0].productId)?.images[0] : undefined,
                  estimatedPrices,
                  siteLabel: `${origin}/chinemaxx/`,
                });
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "chinemaxx-ma-liste.png";
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="btn btn-outline w-full text-[12px] disabled:opacity-50"
            >
              Télécharger l&apos;image
            </button>
            <button
              type="button"
              disabled={priced.lines.length === 0}
              onClick={async () => {
                await navigator.clipboard?.writeText(message);
                setSent("copie");
              }}
              className="btn btn-outline w-full text-[12px] disabled:opacity-50"
            >
              Copier le message
            </button>
          </div>

          {sent && (
            <p className="mt-3 border border-cm-line bg-[#f5f5f5] px-3 py-2 text-[12px] leading-relaxed text-cm-ink">
              {sent === "image" && "Message et visuel transmis à WhatsApp. Votre liste a été vidée."}
              {sent === "lien" && "Message et reflet de votre liste transmis à WhatsApp. Votre liste a été vidée."}
              {sent === "copie" && "Message copié : collez-le dans WhatsApp."}
            </p>
          )}
          <p className="mt-3 text-[12px] leading-relaxed text-cm-ink-muted">
            Aucun paiement en ligne. Un membre de notre équipe prend le relais sur WhatsApp.
          </p>
        </aside>
      </div>
    </>
  );
}
