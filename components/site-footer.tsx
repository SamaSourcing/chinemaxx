import { asset } from "@/lib/asset";
import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/catalogue";
import { categoryLabel, categorySlug } from "@/lib/category-labels";
import { buildWhatsAppLink } from "@/lib/whatsapp/message";

const WA = buildWhatsAppLink("Bonjour ChineMaxx, je souhaite un devis pour du matériel.");

export function SiteFooter() {
  const categories = getCategories();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-cm-line bg-[#f5f5f5]">
      <div className="container-cm grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Link href="/" aria-label="ChineMaxx, accueil" className="inline-block">
            <Image
              src={asset("/brand/chinemaxx-logo.png")}
              alt="ChineMaxx"
              width={900}
              height={263}
              className="logo-blend h-12 w-auto"
            />
          </Link>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-cm-ink-muted">
            Sélection de matériel fabriqué en Chine : tracteurs, engins de chantier, camions, groupes électrogènes et
            pièces. Vous composez la liste, nous chiffrons et suivons l&apos;expédition.
          </p>
          <p className="mt-4 text-[12px] font-bold uppercase tracking-wide text-cm-ink">Aucun paiement en ligne</p>
        </div>

        <nav aria-labelledby="footer-gammes">
          <h2 id="footer-gammes" className="text-[12px] font-bold uppercase tracking-[0.16em] text-cm-ink">
            Catalogue
          </h2>
          <ul className="mt-4 space-y-2.5 text-[13px]">
            {categories.slice(0, 6).map((c) => (
              <li key={c}>
                <Link href={`/catalogue/#${categorySlug(c)}`} className="transition-colors hover:text-cm-accent">
                  {categoryLabel(c)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/catalogue/" className="font-semibold text-cm-ink">Tout le catalogue →</Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-info">
          <h2 id="footer-info" className="text-[12px] font-bold uppercase tracking-[0.16em] text-cm-ink">
            Informations
          </h2>
          <ul className="mt-4 space-y-2.5 text-[13px]">
            <li><Link href="/#approche" className="transition-colors hover:text-cm-accent">Notre approche</Link></li>
            <li><Link href="/nos-gammes/" className="transition-colors hover:text-cm-accent">Nos gammes</Link></li>
            <li><Link href="/panier/" className="transition-colors hover:text-cm-accent">Demander un devis</Link></li>
            <li><Link href="/#contact" className="transition-colors hover:text-cm-accent">Livraison &amp; délais</Link></li>
          </ul>
        </nav>

        <div>
          <h2 className="text-[12px] font-bold uppercase tracking-[0.16em] text-cm-ink">Contact</h2>
          <p className="mt-4 text-[13px] leading-relaxed text-cm-ink-muted">
            Une liste, une question technique ou un besoin de volume ? Notre équipe répond sous 24 h ouvrées.
          </p>
          <a href={WA} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 w-full sm:w-auto">
            Écrire sur WhatsApp
          </a>
          <p className="mt-3 text-[12px] text-cm-ink-muted">Lun–Ven · 8h–18h (GMT+8)</p>
        </div>
      </div>

      <div className="border-t border-cm-line">
        <div className="container-cm flex flex-col gap-2 py-5 text-[12px] text-cm-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} ChineMaxx — Tous droits réservés.</p>
          <p>
            Prix indicatifs, confirmés par devis. Photos non contractuelles.
            {process.env.NEXT_PUBLIC_API_URL ? (
              <>
                {" "}
                <Link href="/admin/" className="underline decoration-cm-line underline-offset-2 hover:text-cm-ink">
                  Espace Sama
                </Link>
              </>
            ) : null}
          </p>
        </div>
      </div>
    </footer>
  );
}
