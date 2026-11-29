const icons = {
  factory: (
    <>
      <path d="M3 21V10l6 3.5V10l6 3.5V7l6 4v10" />
      <path d="M3 21h18" />
      <path d="M7 17h.01M12 17h.01M17 17h.01" />
    </>
  ),
  quote: (
    <>
      <path d="M4 5h16v11H8l-4 4V5Z" />
      <path d="M8 9h8M8 12.5h5" />
    </>
  ),
  ship: (
    <>
      <path d="M3 16l2-6h14l2 6" />
      <path d="M12 5v5M6 16h12l-2 4H8l-2-4Z" />
      <path d="M2 20c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
};

const items = [
  {
    title: "Sélection à la source",
    text: "Références vérifiées directement chez les fabricants chinois.",
    icon: icons.factory,
  },
  {
    title: "Devis sous 24 h",
    text: "Une liste, un prix détaillé, une réponse rapide par WhatsApp.",
    icon: icons.quote,
  },
  {
    title: "Livraison internationale",
    text: "Par mer ou par air, avec suivi jusqu'à destination.",
    icon: icons.ship,
  },
  {
    title: "Accompagnement",
    text: "Un interlocuteur unique, du premier devis à la réception.",
    icon: icons.shield,
  },
];

export function HighlightsRow() {
  return (
    <section aria-label="Nos engagements" className="border-b border-cm-line bg-[#f7f7f7] py-5 md:bg-white md:py-0">
      <ul className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 md:container-cm md:grid md:snap-none md:grid-cols-2 md:gap-0 md:overflow-visible md:px-0 lg:grid-cols-4">
        {items.map((item, i) => (
          <li
            key={item.title}
            className={`flex w-[76%] shrink-0 snap-start gap-3 rounded-[5px] border border-cm-line bg-white p-4 md:w-auto md:shrink md:gap-4 md:rounded-none md:border-0 md:bg-transparent md:py-7 md:px-0 lg:px-7 ${
              i > 1 ? "md:border-t md:border-cm-line lg:border-t-0" : ""
            } ${i % 2 === 1 ? "md:border-l md:border-cm-line" : ""} ${
              i > 0 ? "lg:border-l lg:border-cm-line" : ""
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="mt-0.5 size-7 shrink-0 text-cm-accent md:size-8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {item.icon}
            </svg>
            <div>
              <p className="text-[13px] font-bold uppercase tracking-wide text-cm-ink md:text-[14px]">{item.title}</p>
              <p className="mt-1 text-[13px] leading-snug text-cm-ink-muted md:mt-1.5 md:leading-relaxed">{item.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
