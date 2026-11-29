import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { HeroCarousel } from "@/components/hero-carousel";
import { getCategories, getPriorityProducts, catalogues } from "@/lib/catalogue";

export default function HomePage() {
  const featured = getPriorityProducts(6);
  const carouselSlides = featured.filter((p) => p.images.length > 0).slice(0, 5);
  const categories = getCategories();

  return (
    <>
      {carouselSlides.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-8">
          <HeroCarousel slides={carouselSlides} />
        </section>
      )}

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-widest text-cm-accent">Fabriqué en Chine · Sélection vérifiée</p>
        <h1 className="font-display max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Composez votre liste, recevez votre devis sur WhatsApp.
        </h1>
        <p className="max-w-2xl text-lg text-cm-ink-muted">
          Parcourez {catalogues.map((c) => c.label).join(", ")} et d&apos;autres fournisseurs. Ajoutez vos références,
          puis envoyez la liste à notre équipe. Aucun paiement en ligne.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/catalogue/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-cm-accent px-6 font-semibold text-white hover:bg-cm-accent-hover"
          >
            Voir le catalogue
          </Link>
          <Link
            href="/panier/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-cm-line bg-cm-surface px-6 font-medium"
          >
            Ouvrir ma liste
          </Link>
        </div>
      </section>

      <section aria-labelledby="categories" className="mx-auto max-w-6xl px-4 py-10">
        <h2 id="categories" className="font-display mb-6 text-2xl font-bold">
          Catégories
        </h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {categories.map((c) => (
            <li key={c}>
              <Link
                href={`/catalogue/#${encodeURIComponent(c.toLowerCase().replace(/\s+/g, "-"))}`}
                className="flex min-h-14 items-center rounded-2xl border border-cm-line bg-cm-surface px-4 font-medium hover:border-cm-accent"
              >
                {c}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="best" className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-6 flex items-end justify-between">
            <h2 id="best" className="font-display text-2xl font-bold">
              Références phares
            </h2>
            <Link href="/catalogue/" className="text-sm font-medium text-cm-accent">
              Tout voir
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {featured.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="confiance" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="confiance" className="sr-only">
          Pourquoi nous choisir
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {[
            ["Un humain au bout", "Chaque liste est traitée par un membre de l'équipe sur WhatsApp."],
            ["Pas de paiement en ligne", "Vous recevez un devis avant tout engagement."],
            ["Prix indicatifs signalés", "Les prix marqués « estimation » sont confirmés par notre équipe."],
          ].map(([title, text]) => (
            <li key={title} className="rounded-2xl border border-cm-line bg-cm-surface p-5">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm text-cm-ink-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
