"use client";

import { asset } from "@/lib/asset";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart/store";
import { buildWhatsAppLink } from "@/lib/whatsapp/message";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue/", label: "Catalogue" },
  { href: "/nos-gammes/", label: "Nos gammes" },
  { href: "/#approche", label: "Notre approche" },
  { href: "/#contact", label: "Contact" },
];

const WA = buildWhatsAppLink("Bonjour ChineMaxx, je souhaite recevoir un devis pour du matériel.");

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.2-.7l.5-.6c.1-.2.1-.3 0-.5l-.8-1.9c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.2.3-.9 1-.9 2.3s1 2.6 1.1 2.8a9.7 9.7 0 0 0 3.8 3.4c2.2.9 2.2.6 2.6.6.4 0 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17.5" cy="19.5" r="1.3" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { cart } = useCart();
  const [open, setOpen] = useState(false);
  const count = cart.lines.reduce((sum, l) => sum + l.quantity, 0);
  const cartActive = pathname === "/panier/" || pathname === "/panier";

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-cm-dark text-white/60">
        <div className="container-cm flex h-10 items-center justify-between gap-4 text-[11px] md:text-[12px]">
          <p className="min-w-0 flex-1 truncate">
            Export direct depuis la Chine — matériel agricole, engins et équipements industriels
          </p>
          <div className="hidden shrink-0 items-center gap-6 sm:flex">
            <span className="text-white/80">Devis sous 24 h ouvrées</span>
            <a
              href={WA}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-white transition-colors hover:text-cm-accent"
            >
              <WhatsAppIcon className="size-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-cm-line bg-white">
        <div className="container-cm relative flex h-[76px] items-center justify-between gap-3">
          {/* Téléphone : menu à gauche, logo au centre, panier à droite */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className="grid size-11 place-items-center text-cm-ink lg:hidden"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {open ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>

          <Link href="/" aria-label="ChineMaxx, retour à l'accueil" className="hidden shrink-0 lg:block">
            <Image
              src={asset("/brand/chinemaxx-logo.png")}
              alt="ChineMaxx — Votre partenaire de confiance"
              width={900}
              height={263}
              priority
              className="h-11 w-auto"
            />
          </Link>

          <Link
            href="/"
            aria-label="ChineMaxx, retour à l'accueil"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:hidden"
          >
            <Image
              src={asset("/brand/chinemaxx-logo.png")}
              alt="ChineMaxx — Votre partenaire de confiance"
              width={900}
              height={263}
              priority
              className="h-8 w-auto sm:h-9"
            />
          </Link>

          <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 lg:flex">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-11 items-center px-3.5 text-[13px] font-bold uppercase tracking-wide transition-colors ${
                    active ? "text-cm-ink" : "text-cm-ink-muted hover:text-cm-ink"
                  }`}
                >
                  {link.label}
                  {active && <span aria-hidden className="absolute inset-x-3 bottom-0 h-[3px] bg-cm-accent" />}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 lg:gap-2">
            <Link
              href="/panier/"
              aria-current={cartActive ? "page" : undefined}
              aria-label={`Ma liste${count > 0 ? `, ${count} article${count > 1 ? "s" : ""}` : ", vide"}`}
              className={`relative grid size-11 place-items-center transition-colors ${
                cartActive ? "text-cm-accent" : "text-cm-ink hover:text-cm-accent"
              }`}
            >
              <CartIcon />
              {count > 0 && (
                <span
                  className="absolute right-0 top-1 inline-flex min-w-[18px] justify-center rounded-full bg-cm-accent px-1 text-[11px] font-bold leading-[18px] text-white"
                  aria-hidden="true"
                >
                  {count}
                </span>
              )}
            </Link>

            <Link href="/panier/" className="btn btn-primary hidden lg:inline-flex">
              Demander un devis
            </Link>
          </div>
        </div>
      </div>

      {open && (
        <div id="menu-mobile" className="border-b border-cm-line bg-white lg:hidden">
          <nav aria-label="Menu mobile" className="container-cm flex flex-col pb-4 pt-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex min-h-12 items-center border-b border-cm-line/80 text-sm font-bold uppercase tracking-wide text-cm-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2">
              <Link href="/panier/" className="btn btn-primary w-full">
                Demander un devis
              </Link>
              <a href={WA} target="_blank" rel="noopener noreferrer" className="btn btn-outline w-full">
                <WhatsAppIcon className="size-4" />
                Écrire sur WhatsApp
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
