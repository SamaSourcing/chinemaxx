"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Product } from "@/lib/catalogue";
import { formatUsd } from "@/lib/whatsapp/message";

// Carrousel de l'accueil : défilement automatique, pause au survol et au focus,
// désactivé si l'utilisateur préfère moins d'animations.
export function HeroCarousel({ slides }: { slides: Product[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || paused || slides.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => window.clearInterval(id);
  }, [reduce, paused, slides.length]);

  if (slides.length === 0) return null;
  const slide = slides[index];
  const go = (n: number) => setIndex((n + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carrousel"
      aria-label="Références phares"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative mx-auto grid max-w-6xl items-center gap-6 overflow-hidden rounded-3xl border border-cm-line bg-cm-surface p-6 md:grid-cols-2 md:p-10"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={slide.id}
          initial={reduce ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 1 } : { opacity: 0, x: -24 }}
          transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
          className="flex flex-col gap-4"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-cm-accent">{slide.category}</p>
          <p className="text-sm text-cm-ink-muted">Fabriqué en Chine</p>
          <h2 className="font-display text-3xl font-bold leading-tight">{slide.name}</h2>
          <p className="text-xl font-semibold text-cm-ink">
            {formatUsd(slide.priceUsd)}
            {slide.priceIsEstimate && <span className="ml-2 text-xs font-normal text-cm-ink-muted">estimation</span>}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/produit/${slide.id}/`}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-cm-accent px-6 font-semibold text-white hover:bg-cm-accent-hover"
            >
              Voir le produit
            </Link>
            <Link
              href="/catalogue/"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-cm-line px-6 font-medium"
            >
              Tout le catalogue
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="relative aspect-square">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={slide.images[0] ?? slide.id}
            src={slide.images[0]}
            alt={slide.images[0] ? slide.name : ""}
            aria-hidden={!slide.images[0]}
            className="absolute inset-0 size-full object-contain"
            initial={reduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
          />
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => go(index - 1)}
        aria-label="Référence précédente"
        className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-cm-line bg-cm-surface/90 shadow-sm hover:border-cm-accent"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={() => go(index + 1)}
        aria-label="Référence suivante"
        className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-cm-line bg-cm-surface/90 shadow-sm hover:border-cm-accent"
      >
        ›
      </button>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 md:left-auto md:right-6 md:translate-x-0" role="tablist" aria-label="Choisir une référence">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Référence ${i + 1} : ${s.name}`}
            onClick={() => setIndex(i)}
            className={`size-3 min-h-11 min-w-11 rounded-full bg-cm-ink/20 bg-clip-content p-[14px] transition-colors ${
              i === index ? "bg-cm-accent" : ""
            }`}
          />
        ))}
      </div>
    </section>
  );
}
