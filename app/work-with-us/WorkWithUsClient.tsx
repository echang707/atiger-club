"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cities } from "@/lib/events";
import { supabase } from "@/lib/club/supabase";
import PartnerWall from "@/components/PartnerWall";
import Image from "next/image";
import { Flow, Pillars, PhotoDrift, WordReveal } from "./ScrollPieces";

const CONTACT_EMAIL = "eric@atigerclub.com";
// Supabase table that stores submissions — see run-this-in-supabase.sql.
const IDEAS_TABLE = "work_with_us_submissions";

export default function WorkWithUsClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState(cities[0]);
  const [organization, setOrganization] = useState("");
  const [interest, setInterest] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  const canSubmit =
    name.trim() && email.trim() && interest && details.trim();

  /* The table has no organization/interest columns, so both ride in the
     existing ones: the short "idea" field gets the interest (and the
     organization, when given) and the details open with the organization. */
  const org = organization.trim();
  const ideaLine = org ? `${interest} · ${org}` : interest;
  const detailsText = org ? `Organization: ${org}\n\n${details.trim()}` : details.trim();

  // Fallback only: a pre-filled email to Eric, offered if the save fails.
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Work with Tiger Club: ${ideaLine}`
  )}&body=${encodeURIComponent(
    [
      `Name: ${name}`,
      `Email: ${email}`,
      org ? `Organization: ${org}` : "",
      `City: ${city}`,
      `Interested in: ${interest}`,
      "",
      details,
    ]
      .filter((l, i) => l !== "" || i === 5)
      .join("\n")
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || status === "sending") return;
    setStatus("sending");

    /* Saved straight to Supabase from the browser, same as the
       newsletter. The table allows anonymous INSERT only (see
       run-this-in-supabase.sql), so no .select() afterwards — reading
       the row back would be refused by RLS and look like a failure. */
    const sb = supabase();
    if (!sb) {
      console.error("[work-with-us] Supabase env vars are missing");
      setStatus("error");
      return;
    }

    try {
      const { error } = await sb.from(IDEAS_TABLE).insert({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        city,
        idea: ideaLine,
        details: detailsText,
      });
      if (error) {
        console.error("[work-with-us] insert failed:", error.code, error.message);
        setStatus("error");
        return;
      }
    } catch (err) {
      console.error("[work-with-us] Supabase unreachable:", err);
      setStatus("error");
      return;
    }

    setStatus("sent");
    setName("");
    setEmail("");
    setOrganization("");
    setInterest("");
    setDetails("");
  };

  return (
    <main className="pt-28 md:pt-20 pb-24">
      {/* 1. Hero */}
      <section className="max-w-content mx-auto px-6 md:px-10">
        <div className="grid gap-10 pt-6 md:pt-14 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-16">
          <motion.div {...rise} className="max-w-3xl">
            <p className={EYEBROW}>work with us</p>
            <h1 className="font-display text-[2.6rem] md:text-6xl text-ink leading-[1.05]">
              building stronger businesses through human connection.
            </h1>
            <p className="text-ink/70 mt-6 text-base md:text-lg max-w-xl">
              We help organizations build real communities, strengthen their
              brands and grow for the long run, through in-person experiences,
              lasting relationships and smart use of technology.
            </p>
            <a
              href="#build"
              className="mt-8 inline-flex px-6 py-3 rounded-full text-sm font-medium bg-ink text-paper hover:bg-tiger-fill transition-colors duration-300"
            >
              Let&rsquo;s build together
            </a>
          </motion.div>

          <motion.figure {...rise} className="w-full max-w-sm lg:justify-self-end">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-ink/10 lg:aspect-[4/5]">
              <Image
                src="/images/wwu-bite-club.webp"
                alt="A long table of Tiger Club members sharing dinner at Bite of Korea"
                fill
                priority
                sizes="(min-width:1024px) 24rem, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-wideish text-ink/45">
              Bite Club · Bite of Korea, Atlanta
            </figcaption>
          </motion.figure>
        </div>
      </section>

      {/* 2. Our approach: three layers, one system */}
      <section className={SECTION}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <Pillars
            pillars={PILLARS}
            heading={
              <>
                <p className={EYEBROW}>our approach</p>
                <h2 className={H2}>social infrastructure, built in three layers.</h2>
                <p className="text-ink/70 mt-4 text-base md:text-lg max-w-md">
                  Life is better together. We build the things that make
                  &ldquo;together&rdquo; happen, and keep happening.
                </p>
                <p className="mt-6 max-w-md text-ink/55 text-[15px]">
                  One system, not three services. Experiences start
                  relationships, relationships make what we learn meaningful,
                  and what we learn shapes the next experience.
                </p>
              </>
            }
          />
        </div>
      </section>

      {/* 3. From connection to growth (pins while the steps light up) */}
      <section className="mt-20 md:mt-28 border-t border-ink/10">
        <Flow
          steps={FLOW}
          heading={
            <div className="max-w-2xl">
              <p className={EYEBROW}>from connection to growth</p>
              <h2 className={H2}>more than bringing people through your doors.</h2>
              <p className="text-ink/70 mt-4 text-base md:text-lg">
                We help you understand the people who show up, build
                relationships with them and give them real reasons to keep
                coming back.
              </p>
            </div>
          }
          underneath={
            <div className="flex items-center gap-3 rounded-2xl md:rounded-full border border-dashed border-ink/25 px-5 py-3 text-[14px] text-ink/65">
              <span aria-hidden="true" className="text-tiger-text text-lg leading-none">↻</span>
              <span>
                Data, AI and automation run underneath, learning from each step
                and improving the next.
              </span>
            </div>
          }
        />
        <div className="max-w-content mx-auto px-6 md:px-10">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-ink/10 pt-8 md:grid-cols-4">
            {OUTCOMES.map((o, i) => (
              <motion.div key={o.name} {...rise} transition={{ ...rise.transition, delay: i * 0.06 }}>
                <dt className="font-display text-lg md:text-xl text-ink">{o.name}</dt>
                <dd className="mt-1 text-[14px] text-ink/55">{o.line}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. Built for organizations of all kinds */}
      <section className={SECTION}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <p className={EYEBROW}>built for organizations of all kinds</p>
          <WordReveal
            items={ORGS}
            className="font-display text-3xl md:text-5xl text-ink leading-snug max-w-5xl"
          />
          <p className="mt-8 max-w-2xl text-ink/70 text-base md:text-lg">
            Whatever you are, stronger relationships make a stronger
            organization. We shape the work around your audience, your goals
            and your community.
          </p>
        </div>
        <div className="mt-16 md:mt-24">
          <PhotoDrift photos={DRIFT} />
        </div>
      </section>

      {/* 5. Let's build together */}
      <section id="build" className={`${SECTION} scroll-mt-24`}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <motion.div {...rise} className="max-w-2xl mb-10 md:mb-12">
            <p className={EYEBROW}>let&rsquo;s build together</p>
            <h2 className={H2}>
              let&rsquo;s build something people want to be part of.
            </h2>
            <p className="text-ink/70 mt-4 text-base md:text-lg">
              Bringing an idea to life, building a community around your brand,
              or finding new ways to grow: whatever it is, we&rsquo;d love to
              hear from you.
            </p>
          </motion.div>

          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-stretch">
            <motion.form
              onSubmit={handleSubmit}
              {...rise}
              className="max-w-xl grid gap-5"
            >
              <div className="grid sm:grid-cols-2 gap-5">
                <label className="grid gap-1.5 text-sm">
                  <span className="text-ink/75">Name</span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={INPUT}
                    placeholder="Jamie Lee"
                    autoComplete="name"
                  />
                </label>
                <label className="grid gap-1.5 text-sm">
                  <span className="text-ink/75">Email</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={INPUT}
                    placeholder="jamie@email.com"
                    autoComplete="email"
                  />
                </label>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <label className="grid gap-1.5 text-sm">
                  <span className="text-ink/75">
                    Organization <span className="text-ink/40">(optional)</span>
                  </span>
                  <input
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className={INPUT}
                    placeholder="Your café, company, building…"
                    autoComplete="organization"
                  />
                </label>
                <label className="grid gap-1.5 text-sm">
                  <span className="text-ink/75">City</span>
                  <select value={city} onChange={(e) => setCity(e.target.value)} className={INPUT}>
                    {cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="grid gap-1.5 text-sm">
                <span className="text-ink/75">What are you interested in?</span>
                <select
                  required
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className={`${INPUT} ${interest ? "" : "text-ink/45"}`}
                >
                  <option value="" disabled>
                    Pick one
                  </option>
                  {INTERESTS.map((o) => (
                    <option key={o} value={o} className="text-ink">
                      {o}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-sm">
                <span className="text-ink/75">Tell us what you&rsquo;re envisioning</span>
                <textarea
                  required
                  rows={5}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className={`${INPUT} resize-none`}
                  placeholder="Who it's for, what you'd like to happen, and roughly when."
                />
              </label>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={!canSubmit || status === "sending"}
                  className="px-6 py-3 rounded-full text-sm font-medium bg-ink text-paper hover:bg-tiger-fill transition-colors duration-300 disabled:opacity-40 disabled:hover:bg-ink"
                >
                  {status === "sending" ? "Sending…" : "Send it our way"}
                </button>
                {status === "sent" && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-ink/70"
                  >
                    Got it — we&rsquo;ll be in touch.
                  </motion.span>
                )}
                {status === "error" && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    role="alert"
                    className="text-sm text-ink/70"
                  >
                    That didn&rsquo;t go through.{" "}
                    <a href={mailtoHref} className="underline text-tiger-text">
                      Email it to us instead
                    </a>
                    .
                  </motion.span>
                )}
              </div>
            </motion.form>

            <PartnerWall />
          </div>
        </div>
      </section>
    </main>
  );
}

const EYEBROW = "font-mono text-xs tracking-wideish uppercase text-tiger-text mb-3";
const H2 = "font-display text-3xl md:text-5xl text-ink leading-tight";
const SECTION = "mt-20 md:mt-28 border-t border-ink/10 pt-16 md:pt-24";
const INPUT =
  "rounded-xl border border-ink/15 bg-paper-dim/60 px-4 py-3 text-ink outline-none transition-colors focus:border-tiger";

const rise = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

const PILLARS = [
  {
    name: "Experience infrastructure",
    line: "Bring people together.",
    body: "In-person experiences and activations that introduce new people to your brand, spark real connections and bring your spaces to life.",
  },
  {
    name: "Relationship infrastructure",
    line: "Give people a reason to return.",
    body: "Turning one-time visits into lasting relationships, through community building, member and loyalty programs, and recurring ways to take part.",
  },
  {
    name: "Intelligent infrastructure",
    line: "Make connection scale.",
    body: "Using data, AI and automation to understand your community, personalize how you reach people, spot what's working and measure the impact.",
  },
];

const FLOW = [
  "In-person experiences",
  "Meaningful connections",
  "Lasting relationships",
  "Sustainable growth",
];

const OUTCOMES = [
  { name: "New customers", line: "People who wouldn't have found you otherwise." },
  { name: "Brand affinity", line: "A brand people feel part of." },
  { name: "Revenue & retention", line: "Visits that turn into habits." },
  { name: "Leaner operations", line: "Less manual work behind each gathering." },
];

const DRIFT = [
  { src: "/images/independence-day-reforma.jpg", caption: "Mexican Independence Day · CT Reforma" },
  { src: "/images/oca-georgia-autumn-gala.jpg", caption: "OCA-Georgia Autumn Gala" },
  { src: "/images/dragon-boat-dance.jpg", caption: "Hong Kong Dragon Boat Festival" },
  { src: "/images/plantlanta.jpg", caption: "Plantlanta with Trees Atlanta" },
  { src: "/images/creative-cafe-recuerdos.jpg", caption: "Creative Café Social · Recuerdos" },
  { src: "/images/lantern-parade.jpg", caption: "BeltLine Lantern Parade" },
];

const ORGS = [
  "Independent cafés",
  "Residential communities",
  "Real estate developments",
  "Cultural institutions",
  "Global corporations",
];

const INTERESTS = [
  "Experience collaboration",
  "Community development",
  "Business growth and retention",
  "AI and automation",
  "Something else",
];
