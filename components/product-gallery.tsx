"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// Galerie produit : image principale + miniatures cliquables et navigables au clavier.
export function ProductGallery({ images, alt, fallbackLabel }: { images: string[]; alt: string; fallbackLabel: string }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  if (images.length === 0) {
    return (
      <div className="relative aspect-square rounded-[4px] border border-cm-line bg-[#f5f5f5]" aria-hidden>
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[15px] font-bold text-cm-ink-muted">
          {fallbackLabel}
        </div>
      </div>
    );
  }

  const go = (next: number) => setIndex((next + images.length) % images.length);

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-square overflow-hidden rounded-[4px] border border-cm-line bg-[#f5f5f5]"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
        aria-label={`${alt} — photo ${index + 1} sur ${images.length}. Flèches gauche et droite pour changer.`}
        role="group"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={images[index]}
            src={images[index]}
            alt={`${alt} — vue ${index + 1}`}
            className="absolute inset-0 size-full object-contain p-5"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          />
        </AnimatePresence>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Vue précédente"
              className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center border border-cm-line bg-white/90 text-cm-ink hover:border-cm-ink"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Vue suivante"
              className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center border border-cm-line bg-white/90 text-cm-ink hover:border-cm-ink"
            >
              ›
            </button>
          </>
        )}
        <span className="absolute bottom-3 right-3 bg-white/90 px-2 py-1 text-[11px] font-semibold text-cm-ink-muted">
          {index + 1} / {images.length}
        </span>
      </div>

      <ul className="grid grid-cols-4 gap-2" aria-label="Miniatures">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Afficher la vue ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative aspect-square w-full overflow-hidden rounded-[3px] border bg-[#f5f5f5] transition-colors ${
                i === index ? "border-cm-accent" : "border-cm-line hover:border-cm-ink/50"
              }`}
            >
              <img src={src} alt="" className="size-full object-contain p-1" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
