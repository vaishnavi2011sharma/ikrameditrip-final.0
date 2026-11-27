import { createFileRoute, Link } from "@tanstack/react-router";
import { AppointmentForm } from "@/components/site/AppointmentForm";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORY_ONE_LINER, cardImageSrc } from "@/data/category-cards";
import { PageBanner } from "@/components/site/cards";
import { getDepartments } from "@/lib/data-fns";
import { canonical, jsonLdScript } from "@/lib/search";

export const Route = createFileRoute("/treatments")({
  loader: async () => ({ departments: await getDepartments() }),
  head: () => ({
    meta: [
      { title: "Treatments in India | Ikra Meditrip" },
      {
        name: "description",
        content: "Treatment categories at Ikra Meditrip: choose a category to see its doctors and hospitals in India and to send an enquiry.",
      },
      { property: "og:title", content: "Treatments in India | Ikra Meditrip" },
      { property: "og:url", content: canonical("/treatments") },
    ],
    links: [{ rel: "canonical", href: canonical("/treatments") }],
    scripts: [
      jsonLdScript({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "Treatments in India",
        url: canonical("/treatments"),
        isPartOf: { "@type": "WebSite", name: "Ikra Meditrip", url: canonical("/") },
      }),
    ],
  }),
  component: Treatments,
});

function Treatments() {
  const { departments } = Route.useLoaderData();
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const shown = term ? departments.filter((d) => `${d.name} ${CATEGORY_ONE_LINER[d.slug] ?? ""}`.toLowerCase().includes(term)) : departments;
  return (
    <>
      <PageBanner
        image="/hero/hero-surgery-1600.webp"
        title="Treatments"
        intro="Choose a treatment category to see its doctors and hospitals, and to book an appointment."
        search={{ value: q, onChange: setQ, onSubmit: () => undefined, placeholder: "Search treatments", label: "Search treatments" }}
      />

      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="mb-6 text-sm font-medium text-muted-foreground" aria-live="polite">{shown.length} treatment {shown.length === 1 ? "category" : "categories"}</p>
        {shown.length === 0 ? <p className="text-muted-foreground">No treatment matches your search.</p> : null}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((s) => {
            const img = cardImageSrc(s.slug);
            const line = CATEGORY_ONE_LINER[s.slug];
            return (
              <article key={s.slug} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift">
                {img ? (
                  <Link to="/treatments/$slug" params={{ slug: s.slug }} aria-label={s.name} tabIndex={-1} className="block overflow-hidden bg-white">
                    <img src={img} alt={`${s.name}`} width={640} height={360} loading="lazy" className="aspect-[16/7] w-full object-cover transition duration-500 group-hover:scale-105" />
                  </Link>
                ) : null}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="min-h-[2.75rem] text-base font-semibold leading-snug text-foreground">
                    <Link to="/treatments/$slug" params={{ slug: s.slug }} className="transition-colors group-hover:text-primary">{s.name}</Link>
                  </h2>
                  {line ? <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">{line}</p> : null}
                  <p className="mt-3 inline-flex w-fit rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">{s.doctor_count} doctors · {s.hospital_count} hospitals</p>
                  <Link
                    to="/treatments/$slug"
                    params={{ slug: s.slug }}
                    className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg gradient-brand px-5 text-sm font-semibold text-primary-foreground transition hover:brightness-110 group-hover:shadow-card"
                  >
                    Know More <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20">
        <AppointmentForm
          type="appointment"
          title="Book an appointment / enquire now"
          subtitle="Tell us the treatment you need and we will match you with the right hospital and doctor."
        />
      </section>
    </>
  );
}
