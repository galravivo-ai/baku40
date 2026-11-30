import Link from "next/link";
import { Icon } from "./Icon";

export type RelatedGroup = { title: string; icon: string; links: { href: string; label: string; meta?: string }[] };

/** "Nearby" link groups under a page's main text (internal linking, SEO §2.4). */
export function RelatedLinks({ title = "עוד בסביבה", groups }: { title?: string; groups: RelatedGroup[] }) {
  const shown = groups.filter((g) => g.links.length > 0);
  if (!shown.length) return null;
  return (
    <section className="related ed-block" aria-label={title}>
      <h2 className="related__title">{title}</h2>
      <div className="related__groups">
        {shown.map((g) => (
          <div key={g.title} className="related__group">
            <div className="kicker">{g.title}</div>
            <ul>
              {g.links.map((l) => (
                <li key={l.href}>
                  <Icon name={g.icon} />
                  <Link href={l.href}>{l.label}</Link>
                  {l.meta && <span className="related__meta">{l.meta}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
