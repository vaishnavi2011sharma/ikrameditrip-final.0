import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { AppointmentForm } from "@/components/site/AppointmentForm";
import { Breadcrumbs, ExpandableDoctors, HospitalPhoto, TextBlock } from "@/components/site/cards";
import { RichContent } from "@/components/site/RichContent";
import type { ContentBlock } from "@/data/content-types";
import { HOSPITAL_DOCTORS_INITIAL } from "@/data/ui-config";
import { getHospital } from "@/lib/data-fns";
import { canonical, jsonLdScript } from "@/lib/search";

export const Route = createFileRoute("/hospitals_/$slug")({
  loader: async ({ params }) => {
    const hospital = await getHospital({ data: { slug: params.slug } });
    if (!hospital) throw notFound();
    return { hospital };
  },
  head: ({ loaderData }) => {
    const h = loaderData?.hospital;
    if (!h) return {};
    const title = h.seo_title || `${h.name}, ${h.city} | Doctors, Treatments & Cost | Ikra Meditrip`;
    const desc =
      h.seo_description ||
      h.summary ||
      `${h.name} in ${h.city}, ${h.country}. Speak to Ikra Meditrip for doctors, treatment plans and cost estimates.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc.slice(0, 200) },
        { property: "og:title", content: title },
        { property: "og:description", content: desc.slice(0, 200) },
        ...(h.image_url && !h.is_placeholder_image ? [{ property: "og:image", content: h.image_url }] : []),
      ],
      links: [{ rel: "canonical", href: canonical(`/hospitals/${h.slug}`) }],
      scripts: [
        jsonLdScript({
          "@context": "https://schema.org",
          "@type": "Hospital",
          name: h.name,
          url: canonical(`/hospitals/${h.slug}`),
          address: {
            "@type": "PostalAddress",
            addressLocality: h.city,
            addressCountry: h.country,
            ...(h.address ? { streetAddress: h.address } : {}),
          },
        }),
      ],
    };
  },
  component: HospitalPage,
});

type Group = { heading: string | null; blocks: ContentBlock[] };

/** Splits the hospital's supplied profile into its own headed groups (nothing is rewritten). */
function groupBlocks(blocks: ContentBlock[]): Group[] {
  const out: Group[] = [{ heading: null, blocks: [] }];
  for (const b of blocks) {
    if (b.t === "h" && b.lvl === 2) out.push({ heading: b.text, blocks: [] });
    else out[out.length - 1]!.blocks.push(b);
  }
  return out.filter((g) => g.blocks.length);
}
const FACILITY = /support|additional|facilit|international patient|patient services|infrastructure/i;
const TREATMENT = /treatment|centres? of excellence|speciali|services offered/i;

function HospitalPage() {
  const { hospital: h } = Route.useLoaderData();
  const groups = h.profile ? groupBlocks(h.profile.blocks) : [];
  const overview = groups.filter((g) => !g.heading || !(FACILITY.test(g.heading) || TREATMENT.test(g.heading)));
  const facilities = groups.filter((g) => g.heading && FACILITY.test(g.heading) && !TREATMENT.test(g.heading));
  const treatmentGroups = groups.filter((g) => g.heading && TREATMENT.test(g.heading));
  const where = [h.address, h.city, h.state, h.country].filter(Boolean).join(", ");
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(`${h.name}, ${h.city}, ${h.country}`)}&output=embed`;
  const section = "mx-auto max-w-6xl scroll-mt-28 px-4 pb-10";
  const h2 = "text-2xl font-semibold tracking-tight text-foreground";
  return (
    <>
      <Breadcrumbs items={[{ label: "Hospitals", to: "/hospitals" }, { label: h.name }]} />

      {/* Compact hero: fixed-height photo (cropped, never stretched) with name, location and Book Appointment */}
      <section className="mx-auto max-w-6xl px-4 pt-6">
        <div className="relative overflow-hidden rounded-2xl shadow-card">
          <HospitalPhoto h={h} className="h-48 w-full object-cover sm:h-56 lg:h-64" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-6">
            <div className="min-w-0 text-white">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{h.name}</h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden /> {h.city}{h.state ? `, ${h.state}` : ""}, {h.country}
              </p>
            </div>
            <a href="#enquire" className="inline-flex h-11 items-center rounded-md gradient-brand px-6 text-sm font-semibold text-primary-foreground shadow-card">Book Appointment</a>
          </div>
        </div>
      </section>

      <section id="overview" className={`${section} pt-8`} aria-label="Overview">
        <h2 className={h2}>Overview</h2>
        {h.established || h.beds || h.hospital_type ? (
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {h.established ? <div><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Established</dt><dd className="font-semibold text-foreground">{h.established}</dd></div> : null}
            {h.beds ? <div><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Beds</dt><dd className="font-semibold text-foreground">{h.beds}</dd></div> : null}
            {h.hospital_type ? <div><dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</dt><dd className="font-semibold text-foreground">{h.hospital_type}</dd></div> : null}
          </dl>
        ) : null}
        {h.profile?.accreditation.length ? (
          <div className="mt-4 flex items-center gap-4" aria-label="Accreditations">
            {h.profile.accreditation.map((a) => (
              <img key={a} src={`/hospitals/accreditation/${a.toLowerCase()}.webp`} alt={a === "JCI" ? "Joint Commission International accreditation" : "NABH accreditation"} width={64} height={64} loading="lazy" className="h-14 w-auto" />
            ))}
          </div>
        ) : null}
        {h.accreditations ? <p className="mt-2 text-sm text-muted-foreground">Accreditations: {h.accreditations}</p> : null}
        <div className="mt-4 max-w-4xl">
          <TextBlock text={h.body || h.summary} />
          {overview.map((g, i) => (
            <div key={i} className="mt-4">
              {g.heading ? <h3 className="text-lg font-semibold text-foreground">{g.heading}</h3> : null}
              <RichContent blocks={g.blocks} />
            </div>
          ))}
        </div>
      </section>

      {facilities.length ? (
        <section id="facilities" className={section} aria-label="Facilities">
          <h2 className={h2}>Facilities</h2>
          {facilities.map((g, i) => (
            <div key={i} className="mt-4 max-w-4xl">
              <h3 className="text-lg font-semibold text-foreground">{g.heading}</h3>
              <RichContent blocks={g.blocks} />
            </div>
          ))}
        </section>
      ) : null}

      {h.profile?.gallery.length ? (
        <section id="gallery" className={section} aria-label={`${h.name} gallery`}>
          <h2 className={h2}>Gallery</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {h.profile.gallery.map((g, i) => (
              <figure key={g.src} className="overflow-hidden rounded-xl border border-border bg-card">
                <img src={g.src} alt={`${h.name} - photo ${i + 1}`} width={g.w} height={g.h} loading="lazy" decoding="async" className="h-32 w-full object-cover sm:h-40" />
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {h.departments.length || treatmentGroups.length ? (
        <section id="treatments" className={section} aria-label="Treatments and specialities">
          <h2 className={h2}>Treatments &amp; specialities</h2>
          {h.departments.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {h.departments.map((x) => (
                <Link key={x.slug} to="/treatments/$slug" params={{ slug: x.slug }} className="rounded-full bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground hover:underline">
                  {x.name}
                </Link>
              ))}
            </div>
          ) : null}
          {treatmentGroups.map((g, i) => (
            <div key={i} className="mt-4 max-w-4xl">
              <h3 className="text-lg font-semibold text-foreground">{g.heading}</h3>
              <RichContent blocks={g.blocks} />
            </div>
          ))}
        </section>
      ) : null}

      {h.doctors.length ? (
        <section id="doctors" className={section} aria-label="Associated doctors">
          <h2 className={h2}>Doctors at {h.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{h.doctors.length} verified doctor{h.doctors.length > 1 ? "s" : ""} associated with this hospital.</p>
          <div className="mt-5">
            <ExpandableDoctors doctors={h.doctors} initial={HOSPITAL_DOCTORS_INITIAL} />
          </div>
        </section>
      ) : null}

      <section id="location" className={section} aria-label="Address and map">
        <h2 className={h2}>Address &amp; map</h2>
        <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden />{where}</p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border shadow-card">
          <iframe title={`Map: ${h.name}`} src={mapSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="h-64 w-full border-0 sm:h-72" />
        </div>
      </section>

      <section id="enquire" className="mx-auto max-w-3xl scroll-mt-28 px-4 pb-20">
        <AppointmentForm
          title={`Book an appointment at ${h.name}`}
          subtitle="Share your details and reports for a doctor recommendation at this hospital."
          type="appointment"
          hospitalSlug={h.slug}
        />
      </section>
    </>
  );
}
