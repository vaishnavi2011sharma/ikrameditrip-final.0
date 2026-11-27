import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { AppointmentForm } from "@/components/site/AppointmentForm";
import { Breadcrumbs, ExpandableDoctors, HospitalPhoto } from "@/components/site/cards";
import { RichContent } from "@/components/site/RichContent";
import { COST_PAGES, costPageBySlug } from "@/data/cost-pages";
import { costGuidePath } from "@/data/removed-services";
import { CATEGORY_DOCTORS_INITIAL } from "@/data/ui-config";
import { getCostPageData } from "@/lib/data-fns";
import { canonical, jsonLdScript } from "@/lib/search";

const strip = (t: string) => t.replace(/\*\*|\[([^\]]+)\]\([^)]*\)/g, "$1");

/**
 * Approved treatment guide / cost content (from the client's supplied treatment documents), now inside the Treatments
 * structure: /treatments/<category>/<guide>. There is no separate Treatment Cost page.
 */
export const Route = createFileRoute("/treatments_/$category/$slug")({
  loader: async ({ params }) => {
    const page = costPageBySlug(params.slug);
    if (!page) throw notFound();
    // wrong category in the URL -> the canonical one
    const want = costGuidePath(params.slug);
    if (want !== `/treatments/${params.category}/${params.slug}`) throw redirect({ href: want, statusCode: 301 });
    const data = await getCostPageData({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return { slug: params.slug, data };
  },
  head: ({ loaderData }) => {
    const page = loaderData ? costPageBySlug(loaderData.slug) : undefined;
    if (!page || !loaderData) return {};
    const lead = page.blocks.find((b) => b.t === "p");
    const desc = strip(lead && lead.t === "p" ? lead.text : page.subtitle || page.listCost).slice(0, 200);
    const title = `${page.name} Cost in India | Ikra Meditrip`;
    const url = canonical(costGuidePath(page.slug));
    const parent = loaderData.data.parent;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript({
          "@context": "https://schema.org",
          "@type": "MedicalWebPage",
          name: page.h1,
          url,
          description: desc,
          breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") },
              { "@type": "ListItem", position: 2, name: "Treatments", item: canonical("/treatments") },
              ...(parent ? [{ "@type": "ListItem", position: 3, name: parent.name, item: canonical(`/treatments/${parent.slug}`) }] : []),
              { "@type": "ListItem", position: parent ? 4 : 3, name: page.name, item: url },
            ],
          },
        }),
      ],
    };
  },
  component: GuidePage,
});

function GuidePage() {
  const { slug, data } = Route.useLoaderData();
  const page = costPageBySlug(slug)!;
  const others = COST_PAGES.filter((p) => p.slug !== slug && p.parent === page.parent);
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Treatments", to: "/treatments" },
          ...(data.parent ? [{ label: data.parent.name, to: `/treatments/${data.parent.slug}` }] : []),
          { label: page.name },
        ]}
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{page.h1}</h1>
          {page.subtitle ? <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{page.subtitle}</p> : null}
          <p className="mt-4 max-w-3xl rounded-xl border border-primary/30 bg-primary/5 p-4 font-semibold text-foreground">{page.listCost}</p>
          <div className="mt-6 max-w-4xl"><RichContent blocks={page.blocks} /></div>
          {data.parent ? (
            <p className="mt-8 text-sm">
              <Link to="/treatments/$slug" params={{ slug: data.parent.slug }} className="font-semibold text-primary hover:underline">← Back to {data.parent.name}</Link>
            </p>
          ) : null}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Enquiry">
          <AppointmentForm compact type="cost_enquiry" title={`Know your ${page.name} cost`} subtitle="Send your reports for a written estimate." defaultTreatment={page.name} />
        </aside>
      </div>

      {data.hospitals.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">{page.hospitalsHeading ?? `Best hospitals for ${page.name}`}</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.hospitals.map((h) => (
              <Link key={h.slug} to="/hospitals/$slug" params={{ slug: h.slug }} className="overflow-hidden rounded-2xl border border-border bg-card shadow-card hover:shadow-lift">
                <HospitalPhoto h={{ ...h, is_placeholder_image: h.image_url ? 0 : 1 }} className="h-28 w-full object-cover" />
                <div className="p-4">
                  <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{h.name}</h3>
                  <p className="text-xs text-muted-foreground">{h.city}, {h.country}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {data.doctors.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Doctors for {page.name}</h2>
          <div className="mt-6"><ExpandableDoctors doctors={data.doctors} initial={CATEGORY_DOCTORS_INITIAL} /></div>
        </section>
      ) : null}

      {others.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <h2 className="text-xl font-semibold text-foreground">Related treatment guides</h2>
          <ul className="mt-3 flex flex-wrap gap-3 text-sm">
            {others.map((p) => (
              <li key={p.slug}>
                <a href={costGuidePath(p.slug)} className="rounded-full border border-border px-4 py-2 text-primary hover:bg-muted">{p.name}</a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
