"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buildWhatsAppLink } from "@/lib/whatsapp/message";
import { asset } from "@/lib/asset";

const WA = buildWhatsAppLink("Bonjour ChineMaxx, je souhaite un devis pour du matériel.");

// Visuels d'ambiance : le premier est une photo réelle du DZDS-904 (catalogue),
// les trois autres sont des illustrations d'ambiance (aucune marque tierce visible).
const SLIDES = [
  {
    src: "/brand/amb/a-field.jpg",
    alt: "Tracteur rouge dans un champ labouré au lever du soleil",
    caption: "Matériel agricole",
  },
  {
    src: "/brand/amb/a-site.jpg",
    alt: "Pelle hydraulique sur un chantier de terrassement",
    caption: "Engins de chantier",
  },
  {
    src: "/brand/hero-tractor.jpg",
    alt: "Tracteur DZDS-904 du catalogue",
    caption: "Série DZDS · 50 à 100 ch",
  },
  {
    src: "/brand/amb/a-port.jpg",
    alt: "Terminal portuaire et grues de manutention de conteneurs",
    caption: "Expédition · mer & air",
  },
];

const INTERVAL = 6500;

export function SiteHero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), INTERVAL);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <section
      aria-label="Présentation"
      className="relative isolate overflow-hidden bg-cm-dark"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="absolute inset-0">
        {SLIDES.map((slide, i) => (
          <Image
            key={slide.src}
            src={asset(slide.src)}
            alt={slide.alt}
            width={1600}
            height={900}
            priority={i === 0}
            loading={i === 0 ? undefined : "lazy"}
            aria-hidden={i !== index}
            data-active={i === index}
            className="hero-slide absolute inset-0 size-full object-cover object-center"
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/65 to-black/10" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/55 to-transparent" />

      <div className="container-cm relative flex min-h-[520px] flex-col justify-center py-12 md:min-h-[560px] md:py-20">
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/85">
          <span aria-hidden className="h-[3px] w-8 bg-cm-accent" />
          Import direct · Chine
        </p>

        <h1 className="mt-4 max-w-3xl text-[34px] leading-[1.05] text-white md:mt-5 md:text-[50px] md:leading-[1.08] lg:text-[58px]">
          Le matériel qu&apos;il vous faut, au prix de la source.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
          Tracteurs, engins de chantier, camions, groupes électrogènes et pièces : nous sélectionnons chez les
          fabricants chinois et chiffrons votre liste sous 24 h.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap md:mt-8 md:gap-3">
          <Link href="/catalogue/" className="btn btn-primary w-full px-6 sm:w-auto">
            Voir le catalogue
          </Link>
          <a href={WA} target="_blank" rel="noopener noreferrer" className="btn btn-on-dark w-full px-6 sm:w-auto">
            Demander un devis
          </a>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 text-white md:mt-10 md:flex md:flex-wrap md:gap-x-10 md:gap-y-4">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">Gammes</dt>
            <dd className="mt-1 text-xl font-bold">5 familles</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">Références</dt>
            <dd className="mt-1 text-xl font-bold">130+</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">Devis</dt>
            <dd className="mt-1 text-xl font-bold">24 h ouvrées</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.14em] text-white/55">Expédition</dt>
            <dd className="mt-1 text-xl font-bold">Mer &amp; air</dd>
          </div>
        </dl>
      </div>

      <div className="container-cm relative flex items-center justify-between gap-4 pb-6">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/55">{SLIDES[index].caption}</p>
        <div className="flex items-center gap-2">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Voir le visuel ${i + 1} : ${slide.caption}`}
              aria-current={i === index}
              className={`h-1 w-8 transition-colors ${i === index ? "bg-cm-accent" : "bg-white/30 hover:bg-white/60"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
