"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

// Galerie produit : image principale + miniatures cliquables et navigables au clavier.
// Sans photo, un placeholder neutre est affiché.
export function ProductGallery({ images, alt, fallbackLabel }: { images: string[]; alt: string; fallbackLabel: string }) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  if (images.length === 0) {
    return (
      <div className="relative aspect-square rounded-2xl border border-cm-line bg-cm-surface" aria-hidden>
        <div className="absolute inset-0 flex items-center justify-center font-display text-4xl font-bold text-cm-ink/15">
          {fallbackLabel}
        </div>
      </div>
    );
  }

  const go = (next: number) => setIndex((next + images.length) % images.length);

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-square overflow-hidden rounded-2xl border border-cm-line bg-white"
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
            className="absolute inset-0 size-full object-contain p-4"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          />
        </AnimatePresence>
      </div>

      <ul className="grid grid-cols-4 gap-2" aria-label="Miniatures">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Afficher la vue ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative aspect-square w-full overflow-hidden rounded-xl border bg-white transition-colors ${
                i === index ? "border-cm-accent ring-2 ring-cm-accent/30" : "border-cm-line hover:border-cm-ink"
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
