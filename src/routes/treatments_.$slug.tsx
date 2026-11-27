import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppointmentForm } from "@/components/site/AppointmentForm";
import { CategoryBanner } from "@/components/site/CategoryBanner";
import { Breadcrumbs, ExpandableDoctors, HospitalPhoto, TextBlock } from "@/components/site/cards";
import { CostGuideCards, RichContent } from "@/components/site/RichContent";
import { PROSTHETIC_IMAGES } from "@/data/prosthetic-images";
import { DEPT_CONTENT } from "@/data/dept-content";
import { fallbackSeo } from "@/data/category-seo";
import { CATEGORY_DOCTORS_INITIAL } from "@/data/ui-config";
import { getDepartment, getDepartmentExtras } from "@/lib/data-fns";
import { canonical, jsonLdScript } from "@/lib/search";

const strip = (t: string) => t.replace(/\*\*|\[([^\]]+)\]\([^)]*\)/g, "$1");

/** Approved short description = the first paragraph of the client's own supplied content for the category (nothing is written by us). */
function shortDescription(slug: string): string | null {
  const lead = DEPT_CONTENT[slug]?.blocks.find((b) => b.t === "p");
  return lead && lead.t === "p" ? strip(lead.text) : null;
}

export const Route = createFileRoute("/treatments_/$slug")({
  loader: async ({ params }) => {
    const department = await getDepartment({ data: { slug: params.slug } });
    if (!department) throw notFound();
    const extras = await getDepartmentExtras({ data: { slug: params.slug } });
    return { department, extras };
  },
  head: ({ loaderData }) => {
    const x = loaderData?.department;
    if (!x) return {};
    const fb = fallbackSeo(x.name);
    // the client's supplied SEO title/description (stored on the category) win; the name-only fallback states no medical claim
    const title = x.seo_title || fb.title;
    const desc = x.seo_description || fb.description;
    const url = canonical(`/treatments/${x.slug}`);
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
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") },
            { "@type": "ListItem", position: 2, name: "Treatments", item: canonical("/treatments") },
            { "@type": "ListItem", position: 3, name: x.name, item: url },
          ],
        }),
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { department: x, extras } = Route.useLoaderData();
  const content = DEPT_CONTENT[x.slug];
  const hasContent = !!content && content.blocks.length > 0;
  const hospitals = (extras.hospitals.length ? extras.hospitals : x.hospitals).slice(0, 6);
  const intro = shortDescription(x.slug);
  return (
    <>
      <Breadcrumbs items={[{ label: "Treatments", to: "/treatments" }, { label: x.name }]} />
      <CategoryBanner slug={x.slug}>
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">{x.name}</h1>
        {intro ? <p className="mt-3 line-clamp-3 max-w-2xl text-base text-muted-foreground sm:text-lg">{intro}</p> : null}
        <div className="mt-5 flex flex-wrap gap-3">
          <a href="#enquire" className="inline-flex h-11 items-center rounded-md gradient-brand px-6 text-sm font-semibold text-primary-foreground shadow-card">Book Appointment</a>
          {x.doctors.length ? <a href="#doctors" className="inline-flex h-11 items-center rounded-md border border-primary bg-background px-6 text-sm font-semibold text-primary">View doctors</a> : null}
        </div>
      </CategoryBanner>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          {hasContent ? <RichContent blocks={content!.blocks} /> : <TextBlock text={x.body} />}
          {!hasContent && !x.body ? (
            <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Treatment information for this category is being prepared. Use the form to speak to our team.
            </p>
          ) : null}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Enquiry">
          <AppointmentForm
            compact
            type="appointment"
            title="Book an appointment"
            subtitle={`Enquire about ${x.name}.`}
            defaultTreatment={x.name}
          />
        </aside>
      </div>

      {x.slug === "prosthetic-and-artificial-body-parts" && PROSTHETIC_IMAGES.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-10" aria-label="Prosthetic photographs">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROSTHETIC_IMAGES.map((im) => (
              <figure key={im.src} className="overflow-hidden rounded-2xl border border-border bg-card">
                <img src={im.src} alt={im.alt} width={im.width} height={im.height} loading="lazy" decoding="async" className="h-40 w-full object-cover" />
                <figcaption className="px-3 py-2 text-xs text-muted-foreground">{im.credit}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <CostGuideCards deptSlug={x.slug} title="Treatment guides and costs" />

      {hospitals.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">Hospitals for {x.name}</h2>
            <Link to="/hospitals" className="text-sm font-semibold text-primary hover:underline">All hospitals →</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hospitals.map((h) => (
              <Link key={h.slug} to="/hospitals/$slug" params={{ slug: h.slug }}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-card hover:shadow-lift">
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

      {x.doctors.length ? (
        <section id="doctors" className="mx-auto max-w-6xl scroll-mt-28 px-4 pb-10">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Doctors for {x.name}</h2>
          <div className="mt-6">
            <ExpandableDoctors doctors={x.doctors} initial={CATEGORY_DOCTORS_INITIAL} />
          </div>
        </section>
      ) : null}

      <section id="enquire" className="mx-auto max-w-3xl scroll-mt-28 px-4 pb-20">
        <AppointmentForm
          type="appointment"
          title={`Book an appointment: ${x.name}`}
          subtitle="Send your details and reports and a patient coordinator will reply within 24 hours."
          defaultTreatment={x.name}
        />
      </section>
    </>
  );
}
