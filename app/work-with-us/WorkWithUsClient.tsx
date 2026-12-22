"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/club/supabase";
import PartnerWall from "@/components/PartnerWall";
import Image from "next/image";
import { Flow, Pillars, PhotoDrift, WordReveal } from "./ScrollPieces";

const CONTACT_EMAIL = "eric@atigerclub.com";
// Supabase table that stores submissions — see run-this-in-supabase.sql.
const IDEAS_TABLE = "work_with_us_submissions";

export default function WorkWithUsClient() {
  // About you
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [website, setWebsite] = useState("");
  // The partnership
  const [industry, setIndustry] = useState("");
  const [locations, setLocations] = useState("");
  const [objectives, setObjectives] = useState<string[]>([]);
  const [partnership, setPartnership] = useState("");
  const [budget, setBudget] = useState("");
  const [budgetScope, setBudgetScope] = useState<"Per project" | "Recurring">("Per project");
  const [timeline, setTimeline] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );

  const budgetHasScope = budget !== "" && budget !== "Open to discussion";

  const canSubmit =
    name.trim() &&
    email.trim() &&
    company.trim() &&
    role.trim() &&
    industry.trim() &&
    locations.trim() &&
    objectives.length > 0 &&
    partnership &&
    timeline &&
    details.trim();

  function toggleObjective(o: string) {
    setObjectives((cur) => (cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]));
  }

  /* The table keeps its original columns (name, email, city, idea,
     details), so the new fields ride in them: city holds the target
     location(s), idea a one-line summary for the inbox, and details the
     full inquiry as a readable block. No database change needed, and the
     email alert shows everything. */
  const budgetLine = budget ? (budgetHasScope ? `${budget} (${budgetScope.toLowerCase()})` : budget) : "Not given";
  const ideaLine = `${partnership || "Partnership"} · ${company.trim()}`;
  const detailsText = [
    `Company: ${company.trim()}`,
    `Role: ${role.trim()}`,
    `Website / social: ${website.trim() || "-"}`,
    `Business type: ${industry.trim()}`,
    `Location(s): ${locations.trim()}`,
    `Objectives: ${objectives.join(", ")}`,
    `Partnership type: ${partnership}`,
    `Budget: ${budgetLine}`,
    `Timeline: ${timeline}`,
    "",
    "About the space and goals:",
    details.trim(),
  ].join("\n");

  // Fallback only: a pre-filled email to Eric, offered if the save fails.
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Partnership inquiry: ${ideaLine}`
  )}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n${detailsText}`)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || status === "sending") return;
    setStatus("sending");

    /* Saved straight to Supabase from the browser. The table allows
       anonymous INSERT only, so no .select() afterwards: reading the row
       back would be refused and look like a failure. */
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
        city: locations.trim().slice(0, 100),
        idea: ideaLine.slice(0, 500),
        details: detailsText.slice(0, 5000),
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
    setCompany("");
    setRole("");
    setWebsite("");
    setIndustry("");
    setLocations("");
    setObjectives([]);
    setPartnership("");
    setBudget("");
    setBudgetScope("Per project");
    setTimeline("");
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
            <p className="text-ink/70 mt-5 text-base md:text-lg max-w-xl">
              Tiger Club brings people together through shared experiences. We
              partner with businesses, brands and places to bring more people
              through their doors, and give them reasons to come back.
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
                Presence, our own technology, learns from every step.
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

      {/* 4. Powered by Presence */}
      <section className={SECTION}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-16">
            <motion.div {...rise}>
              <p className={EYEBROW}>our technology</p>
              <h2 className={H2}>powered by presence.</h2>
              <p className="text-ink/70 mt-4 text-base md:text-lg max-w-md">
                Presence is our customer intelligence and loyalty platform. It
                connects the experiences we run with lasting customer
                relationships, so we can see who engages, encourage return
                visits and keep improving what we do.
              </p>
              <p className="mt-4 max-w-md text-[15px] text-ink/55">
                We set it up around how your business already runs.
              </p>
            </motion.div>

            <dl className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:pt-2">
              {PRESENCE.map((c, i) => (
                <motion.div
                  key={c.name}
                  {...rise}
                  transition={{ ...rise.transition, delay: i * 0.06 }}
                  className="border-t border-ink/10 pt-5"
                >
                  <dt className="flex items-center gap-2 font-display text-lg md:text-xl text-ink">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-tiger-fill" />
                    {c.name}
                  </dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-ink/60">{c.line}</dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 5. Who we work with */}
      <section className={SECTION}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <p className={EYEBROW}>who we work with</p>
          <WordReveal
            items={ORGS}
            className="font-display text-2xl md:text-4xl text-ink leading-snug max-w-4xl"
          />
          <p className="mt-8 max-w-2xl text-ink/70 text-base md:text-lg">
            From individual activations to ongoing growth partnerships, we
            tailor our approach to your space, audience, objectives and budget.
          </p>
          <ul className="mt-5 flex max-w-3xl flex-wrap gap-2">
            {OFFERINGS.map((o) => (
              <li
                key={o}
                className="rounded-full border border-ink/15 px-3.5 py-1.5 text-[13px] text-ink/70"
              >
                {o}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-12 md:mt-16">
          <PhotoDrift photos={DRIFT} />
        </div>
      </section>

      {/* 6. Let's build together */}
      <section id="build" className={`${SECTION} scroll-mt-24`}>
        <div className="max-w-content mx-auto px-6 md:px-10">
          <motion.div {...rise} className="max-w-2xl mb-10 md:mb-12">
            <p className={EYEBROW}>let&rsquo;s build together</p>
            <h2 className={H2}>
              let&rsquo;s build something people want to be part of.
            </h2>
            <p className="text-ink/70 mt-4 text-base md:text-lg">
              Tell us a little about your business and what you&rsquo;d like to
              accomplish. It takes about two minutes.
            </p>
          </motion.div>

          <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-start">
            <motion.form
              onSubmit={handleSubmit}
              {...rise}
              className="max-w-xl grid gap-5"
            >
              <p className={GROUP}>about you</p>
              <div className="grid sm:grid-cols-2 gap-5">
                <TextField label="Full name" value={name} onChange={setName} placeholder="Jamie Lee" autoComplete="name" required />
                <TextField label="Business email" type="email" value={email} onChange={setEmail} placeholder="jamie@company.com" autoComplete="email" required />
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <TextField label="Company or organization" value={company} onChange={setCompany} placeholder="Your café, brand, property…" autoComplete="organization" required />
                <TextField label="Role or title" value={role} onChange={setRole} placeholder="Owner, marketing lead…" autoComplete="organization-title" required />
              </div>
              <TextField label="Website or social media" optional value={website} onChange={setWebsite} placeholder="yourbusiness.com or @handle" autoComplete="url" />

              <p className={`${GROUP} mt-4`}>the partnership</p>
              <div className="grid sm:grid-cols-2 gap-5">
                <TextField label="Business type or industry" value={industry} onChange={setIndustry} placeholder="Coffee shop, brewery, apartments…" required />
                <TextField label="Target location(s)" value={locations} onChange={setLocations} placeholder="Atlanta, Decatur…" required />
              </div>

              <fieldset className="grid gap-2.5 text-sm">
                <legend className="mb-2.5 text-ink/75">
                  Primary objectives <span className="text-ink/40">(pick any)</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {OBJECTIVES.map((o) => {
                    const on = objectives.includes(o);
                    return (
                      <label
                        key={o}
                        className={`cursor-pointer rounded-full border px-3.5 py-2 text-[13px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-tiger ${
                          on
                            ? "border-ink bg-ink text-paper"
                            : "border-ink/15 bg-paper-dim/60 text-ink/75 hover:border-ink/35"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={on}
                          onChange={() => toggleObjective(o)}
                        />
                        {o}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid sm:grid-cols-2 gap-5">
                <SelectField label="Type of partnership" value={partnership} onChange={setPartnership} options={PARTNERSHIPS} required />
                <SelectField label="Anticipated timeline" value={timeline} onChange={setTimeline} options={TIMELINES} required />
              </div>

              <div className="grid gap-3">
                <SelectField label="Anticipated budget" optional value={budget} onChange={setBudget} options={BUDGETS} />
                {budgetHasScope && (
                  <div role="radiogroup" aria-label="Budget is" className="flex gap-2">
                    {(["Per project", "Recurring"] as const).map((s) => (
                      <label
                        key={s}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-tiger ${
                          budgetScope === s
                            ? "border-ink bg-ink text-paper"
                            : "border-ink/15 text-ink/70 hover:border-ink/35"
                        }`}
                      >
                        <input
                          type="radio"
                          name="budget-scope"
                          className="sr-only"
                          checked={budgetScope === s}
                          onChange={() => setBudgetScope(s)}
                        />
                        {s}
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <label className="grid gap-1.5 text-sm">
                <span className="text-ink/75">
                  Tell us about your space, objectives and what you&rsquo;d like to accomplish
                </span>
                <textarea
                  required
                  rows={5}
                  maxLength={3000}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className={`${INPUT} resize-none`}
                  placeholder="What your space is like, who you'd love to reach, and what success looks like."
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
              <p className="text-[13px] leading-relaxed text-ink/50">
                Once we receive your inquiry, we&rsquo;ll be in touch to schedule
                an introductory conversation and explore how we can work
                together.
              </p>
            </motion.form>

            <div className="pw-natural mt-16 lg:mt-0 lg:sticky lg:top-28">
              <PartnerWall />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  required,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <label className="grid gap-1.5 text-sm">
      <span className="text-ink/75">
        {label} {optional && <span className="text-ink/40">(optional)</span>}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={INPUT}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={200}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  required,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm">
      <span className="text-ink/75">
        {label} {optional && <span className="text-ink/40">(optional)</span>}
      </span>
      <select
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT} w-full min-w-0 truncate pr-8 ${value ? "" : "text-ink/45"}`}
      >
        <option value="">{optional ? "Prefer not to say" : "Pick one"}</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink">
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

const GROUP = "font-mono text-[11px] tracking-wideish uppercase text-ink/45";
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
    body: "We design, promote and run physical experiences tailored to your space, audience and goals, bringing new people through your doors.",
  },
  {
    name: "Relationships",
    line: "Give them a reason to return.",
    body: "We turn first visits into lasting relationships through recurring programming, loyalty and real reasons to come back.",
  },
  {
    name: "Intelligence",
    line: "Make connection scale.",
    body: "We use customer data, local insight and our own technology to measure engagement and shape what comes next.",
  },
];

const PRESENCE = [
  { name: "Customer intelligence", line: "Understand your audience and how they engage with your business." },
  { name: "Loyalty & retention", line: "Give customers reasons to return, through personal rewards and ongoing engagement." },
  { name: "Impact measurement", line: "Track participation, customer activity and how each activation performs." },
  { name: "Growth strategy", line: "Use what we learn to shape future experiences and spot new opportunities." },
];

const OFFERINGS = [
  "Activation planning & promotion",
  "Recurring programming",
  "Customer acquisition",
  "Loyalty & rewards",
  "Measurement",
  "Ongoing growth strategy",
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
  "Cafés",
  "Restaurants",
  "Retailers",
  "Breweries",
  "Residential communities",
  "Real estate developments",
  "Cultural institutions",
  "Brands",
];

const OBJECTIVES = [
  "Increase foot traffic and visitation",
  "Acquire new customers",
  "Improve customer retention and loyalty",
  "Activate a physical space",
  "Build community and brand awareness",
  "Drive sales and revenue",
  "Other",
];

const PARTNERSHIPS = [
  "Individual activation or campaign",
  "Recurring experiences or programming",
  "Ongoing strategic partnership",
  "Open to recommendations",
];

const BUDGETS = [
  "Under $2,500",
  "$2,500–$5,000",
  "$5,000–$10,000",
  "$10,000–$25,000",
  "$25,000+",
  "Open to discussion",
];

const TIMELINES = [
  "Within 30 days",
  "Within 1–3 months",
  "Within 3–6 months",
  "Flexible / exploring",
];
