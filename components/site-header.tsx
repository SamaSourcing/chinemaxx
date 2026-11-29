"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart/store";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue/", label: "Catalogue" },
];

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="17.5" cy="19.5" r="1.3" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { cart } = useCart();
  const count = cart.lines.reduce((sum, l) => sum + l.quantity, 0);
  const cartActive = pathname === "/panier/" || pathname === "/panier";

  return (
    <header className="sticky top-0 z-30 border-b border-cm-line bg-cm-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="font-display text-xl font-bold text-cm-accent">
          ChineMaxx
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1">
          {links.map((link) => {
            const active = pathname === link.href || pathname === link.href.replace(/\/$/, "");
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                  active ? "bg-cm-accent/10 text-cm-accent" : "text-cm-ink-muted hover:text-cm-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/panier/"
            aria-current={cartActive ? "page" : undefined}
            aria-label={`Mon panier${count > 0 ? `, ${count} article${count > 1 ? "s" : ""}` : ", vide"}`}
            className={`relative ml-1 flex size-11 items-center justify-center rounded-lg transition-colors ${
              cartActive ? "bg-cm-accent/10 text-cm-accent" : "text-cm-ink hover:text-cm-accent"
            }`}
          >
            <CartIcon />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 justify-center rounded-full bg-cm-accent px-1.5 text-xs font-semibold text-white" aria-hidden="true">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
