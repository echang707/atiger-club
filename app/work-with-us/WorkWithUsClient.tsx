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
        <div className="grid gap-10 md:pt-6 lg:grid-cols-2 lg:items-center lg:gap-16">
          <motion.div {...rise}>
            <p className={EYEBROW}>work with us</p>
            <h1 className="font-display text-[2.6rem] md:text-6xl text-ink leading-[1.05]">
              building stronger businesses through human connection.
            </h1>
            <p className="text-ink/70 mt-5 text-base md:text-lg">
              Experiences that bring people in. Relationships that bring them back.
            </p>
            <a
              href="#build"
              className="mt-8 inline-flex px-6 py-3 rounded-full text-sm font-medium bg-ink text-paper hover:bg-tiger-fill transition-colors duration-300"
            >
              Let&rsquo;s build together
            </a>
          </motion.div>

          <motion.figure {...rise} className="w-full max-w-lg lg:justify-self-end">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-ink/10">
              <Image
                src="/images/wwu-bite-club.webp"
                alt="A full table of Tiger Club members at Bite of Korea, one of our partner venues"
                fill
                priority
                sizes="(min-width:1024px) 32rem, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-wideish text-ink/45">
              Partner venue · Bite of Korea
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
                <h2 className={H2}>three layers, one system.</h2>
                <p className="text-ink/60 mt-4 text-base md:text-lg">Life is better together.</p>
              </>
            }
          />
        </div>
      </section>

      {/* 3. From connection to growth (pins while the steps light up) */}
      <section className="mt-16 md:mt-20 border-t border-ink/10">
        <Flow
          steps={FLOW}
          heading={
            <>
              <p className={EYEBROW}>how it works</p>
              <h2 className={H2}>from connection to growth.</h2>
            </>
          }
          underneath={
            <>
              <p className="flex items-center gap-3 text-[15px] text-ink/60">
                <span aria-hidden="true" className="text-tiger-text text-lg leading-none">↻</span>
                Data, AI and automation improve every step.
              </p>
              <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-ink/10 pt-8 font-display text-lg md:mt-14 md:text-xl text-ink">
                {OUTCOMES.map((o) => (
                  <li key={o} className="flex items-center gap-2">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-tiger-fill" />
                    {o}
                  </li>
                ))}
              </ul>
            </>
          }
        />
      </section>

      {/* 4. Who we work with */}
      <section className={SECTION}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <p className={EYEBROW}>who we work with</p>
          <WordReveal
            items={ORGS}
            className="font-display text-2xl md:text-4xl text-ink leading-snug max-w-4xl"
          />
        </div>
        <div className="mt-12 md:mt-16">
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
              Tell us what you have in mind.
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
const SECTION = "mt-16 md:mt-20 border-t border-ink/10 pt-14 md:pt-20";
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
    name: "Experiences",
    line: "Bring people together.",
    body: "Events and activations that bring new people into your space.",
  },
  {
    name: "Relationships",
    line: "Give them a reason to return.",
    body: "Community, loyalty and membership that turn visits into habits.",
  },
  {
    name: "Intelligence",
    line: "Make connection scale.",
    body: "Data, AI and automation to understand people and measure impact.",
  },
];

const FLOW = ["Experiences", "Connections", "Relationships", "Growth"];

const OUTCOMES = ["New customers", "Brand affinity", "Revenue & retention", "Leaner operations"];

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
