import Link from "next/link";

export type CategoryTile = {
  name: string;
  slug: string;
  count: number;
  image?: string;
};

export function CategoryTiles({ tiles }: { tiles: CategoryTile[] }) {
  return (
    <section id="gammes" className="scroll-mt-32 bg-white py-12 md:py-20">
      <div className="container-cm">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cm-line pb-5">
          <div>
            <p className="eyebrow">Gamme de produits</p>
            <h2 className="section-title mt-2">Nos familles de matériel</h2>
          </div>
          <Link
            href="/catalogue/"
            className="text-[13px] font-bold uppercase tracking-wide text-cm-ink underline decoration-cm-accent decoration-2 underline-offset-4 hover:text-cm-accent"
          >
            Tout le catalogue
          </Link>
        </div>

        <ul className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:mt-8 md:grid md:snap-none md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-4">
          {tiles.map((tile) => (
            <li key={tile.slug} className="w-[72%] shrink-0 snap-start md:w-auto md:shrink">
              <Link
                href={`/catalogue/#${tile.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-cm-line bg-white transition-colors hover:border-cm-ink/40"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-cm-panel">
                  {tile.image ? (
                    <img
                      src={tile.image}
                      alt={tile.name}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <span className="grid size-full place-items-center px-4 text-center text-[12px] font-semibold text-cm-ink-muted">
                      {tile.name}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 border-t border-cm-line px-4 py-3">
                  <div>
                    <p className="text-[14px] font-bold leading-snug text-cm-ink group-hover:text-cm-accent">
                      {tile.name}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-cm-ink-muted">
                      {tile.count} référence{tile.count > 1 ? "s" : ""}
                    </p>
                  </div>
                  <span aria-hidden className="text-cm-ink-muted transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
