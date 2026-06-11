import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { DocToc } from "./DocToc";
import type { LegalDoc as Doc } from "@/lib/content/legal";

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

/** Reading layout for versioned trust documents (rules, AML/KYC). Content is
 *  server-rendered (SEO); the sticky TOC is a small client island (scroll-spy). */
export function LegalDoc({ doc }: { doc: Doc }) {
  return (
    <div className="container-rail py-8 md:py-12">
      {/* document hero */}
      <header className="panel relative overflow-hidden p-6 md:p-8">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-md bg-surface-2 text-accent ring-1 ring-[color:var(--line-accent)]">
              <Icon name={doc.icon} size={22} />
            </span>
            <Badge variant="outline">ред. {doc.version}</Badge>
            <span className="num text-xs text-text-muted">Обновлено {formatDate(doc.updated)}</span>
          </div>
          <h1 className="mt-4 text-[var(--fs-h1)]">{doc.title}</h1>
          <p className="mt-3 leading-relaxed text-text-dim">{doc.intro}</p>
        </div>
      </header>

      {/* highlights */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {doc.highlights.map((h) => (
          <div key={h.title} className="panel flex gap-3 p-4">
            <Icon name="check" size={18} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <div className="text-sm font-medium">{h.title}</div>
              <div className="mt-0.5 text-sm leading-relaxed text-text-dim">{h.text}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
        <DocToc items={doc.sections.map((s) => ({ id: s.id, title: s.title }))} />

        {/* sections */}
        <div className="max-w-3xl space-y-8">
          {doc.sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <div className="flex items-baseline gap-3">
                <span className="num shrink-0 text-sm font-semibold text-accent/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="text-lg font-semibold md:text-xl">
                  {s.title.replace(/^\d+\.\s*/, "")}
                </h2>
              </div>
              <div className="mt-3 space-y-3 border-l border-[color:var(--line)] pl-[calc(0.75rem+1.5ch)]">
                {s.body.map((p, j) => (
                  <p key={j} className="leading-relaxed text-text-dim">{p}</p>
                ))}
                {s.list && (
                  <ul className="mt-2 space-y-1.5">
                    {s.list.map((item, j) => (
                      <li key={j} className="flex gap-2.5 text-text-dim">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
