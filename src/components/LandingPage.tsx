"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import { useVeyaStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { Logo } from "./Logo";
import { PrimaryButton } from "./ui";

const LANDING_IMAGES = {
  hero: "/landing/hero-consult.jpg",
  listen: "/landing/medicines.jpg",
  doctor: "/landing/doctor-review.jpg",
  family: "/landing/family-care.jpg",
} as const;

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
};

const faqs = [
  {
    q: "Does Veya replace my doctor?",
    a: "No. Veya helps you understand and follow instructions your doctor already gave. It never diagnoses, prescribes, or invents medical advice.",
  },
  {
    q: "Which languages are supported?",
    a: "English, Tamil, and Hindi — including natural code-switching like Tamil-English and Hindi-English, plus varied Indian accents and speaking speeds.",
  },
  {
    q: "Is recording private?",
    a: "Consent is required before any recording. Patients control family sharing and can revoke access anytime. Original transcripts stay available for review.",
  },
  {
    q: "What if the AI mishears a medicine?",
    a: "Uncertain words are flagged. Unclear dosages are never guessed — they go to the doctor for review before anything becomes confirmed guidance.",
  },
  {
    q: "Can family members help?",
    a: "Yes. Patients can grant caregivers permission to view the care plan and manage reminders, with clear visibility into what is shared.",
  },
  {
    q: "Does it work without perfect internet?",
    a: "Progress can be saved locally with honest sync status. Veya never shows a false success when something is still waiting to sync.",
  },
];

function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LandingPage() {
  const setScreen = useVeyaStore((s) => s.setScreen);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const start = () => {
    setScreen("onboarding");
    toast("Welcome to Veya", {
      detail: "Works fully offline — no database required",
      tone: "ok",
      duration: 2800,
    });
  };

  return (
    <div className="veya-landing relative z-10 min-h-dvh overflow-x-hidden">
      {/* Floating liquid-glass nav — styles via Tailwind so they always ship */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-4 sm:px-5 sm:pt-5">
        <motion.div
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto relative flex w-full max-w-[920px] items-center justify-between gap-3 overflow-hidden rounded-[1.6rem] border border-[var(--veya-stroke)] bg-white px-3 py-2 shadow-[var(--veya-shadow-lift)] sm:rounded-full sm:px-4 sm:py-2.5"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.65)_0%,transparent_45%,rgba(61,214,198,0.12)_100%)]"
          />
          <Logo className="relative z-10 h-7 w-auto shrink-0 sm:h-8" priority />
          <nav className="relative z-10 hidden items-center gap-0.5 md:flex">
            {[
              ["#product", "Product"],
              ["#how", "How it works"],
              ["#safety", "Safety"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="rounded-full px-3.5 py-2 text-sm font-semibold text-veya-muted transition hover:bg-white/60 hover:text-veya-ink"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="relative z-10 flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={start}
              className="hidden rounded-full px-3.5 py-2 text-sm font-bold text-veya-ink/80 transition hover:bg-white/55 hover:text-veya-ink sm:inline-flex"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={start}
              className="rounded-full bg-[#0A1128] px-3.5 py-2 text-sm font-bold text-white shadow-[var(--veya-shadow)] transition hover:-translate-y-0.5 sm:px-4 sm:py-2.5"
            >
              Get started
            </button>
          </div>
        </motion.div>
      </header>

      {/* Hero — full-bleed care photo + brand composition */}
      <section
        ref={heroRef}
        className="relative isolate min-h-[92dvh] overflow-hidden px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-32"
      >
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden
        >
          <Image
            src={LANDING_IMAGES.hero}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_30%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(247,252,250,0.94)_0%,rgba(247,252,250,0.82)_42%,rgba(7,34,29,0.35)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(32,196,178,0.18),transparent_45%)]" />
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-6xl flex-col items-start"
        >
          <motion.p
            variants={fadeUp}
            className="text-[0.78rem] font-bold uppercase tracking-[0.22em] text-veya-teal-deep"
          >
            Voice-first healthcare for India
          </motion.p>
          <motion.h1
            variants={fadeUp}
            className="veya-brand mt-5 max-w-[14ch] text-[3.2rem] leading-[0.95] tracking-[-0.045em] text-[#0A1128] sm:text-[5.2rem]"
          >
            Care you can hear.
            <span className="block text-veya-teal">Instructions you keep.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-6 max-w-[38rem] text-lg leading-relaxed text-veya-muted sm:text-xl"
          >
            Veya turns doctor consultations into clear, approved care plans —
            then answers family questions by voice in English, Tamil, and Hindi.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-3">
            <PrimaryButton
              className="!w-auto !min-h-[3.4rem] !rounded-full !px-8"
              onClick={start}
            >
              Get started free
            </PrimaryButton>
            <a
              href="#how"
              className="inline-flex min-h-[3.4rem] items-center rounded-full border border-[var(--veya-stroke-strong)] bg-white/90 px-6 text-base font-bold text-veya-ink shadow-[var(--veya-shadow)] backdrop-blur-sm"
            >
              See how it works
            </a>
          </motion.div>
          <motion.p
            variants={fadeUp}
            className="mt-5 text-sm font-medium text-veya-muted"
          >
            No invented dosages · Doctor approval required · Built for elderly patients
          </motion.p>
        </motion.div>
      </section>

      {/* Social proof strip */}
      <section className="border-y border-[var(--veya-stroke)] bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 sm:grid-cols-4 sm:px-8">
          {[
            ["3", "Languages"],
            ["Consent-first", "Recording"],
            ["Doctor gate", "Before advice"],
            ["Family share", "Revocable"],
          ].map(([value, label]) => (
            <Reveal key={label}>
              <p className="veya-brand text-2xl text-[#0A1128] sm:text-3xl">{value}</p>
              <p className="mt-1 text-sm font-semibold text-veya-muted">{label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Product */}
      <section id="product" className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
              Product
            </p>
            <h2 className="veya-brand mt-3 max-w-[16ch] text-4xl tracking-[-0.03em] text-[#0A1128] sm:text-5xl">
              A companion after the consultation ends.
            </h2>
            <p className="mt-4 max-w-2xl text-lg text-veya-muted">
              Hospital visits move fast. Prescriptions are hard to read. Families
              forget timing. Veya listens, organises, waits for doctor approval,
              then stays available by voice.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Listen & organise",
                body: "Capture diagnosis notes, medicines, tests, lifestyle advice, and follow-ups — only what was clearly said.",
                image: LANDING_IMAGES.listen,
                alt: "Medicines and care instructions after a clinic visit",
              },
              {
                title: "Doctor review",
                body: "Drafts stay marked awaiting approval. Doctors edit, flag uncertainty, then approve or reject.",
                image: LANDING_IMAGES.doctor,
                alt: "Doctor reviewing patient care details",
              },
              {
                title: "Ask by voice",
                body: "Patients ask naturally. Veya answers only from the approved plan — or tells you to check with your doctor.",
                image: LANDING_IMAGES.family,
                alt: "Family supporting a loved one with care at home",
              },
            ].map((item, i) => (
              <Reveal key={item.title}>
                <motion.article
                  whileHover={{ y: -4 }}
                  className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[var(--veya-stroke)] bg-white shadow-[var(--veya-shadow)]"
                >
                  <div className="relative h-44 w-full overflow-hidden sm:h-48">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p className="text-sm font-bold text-veya-teal">0{i + 1}</p>
                    <h3 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] text-[#0A1128]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-veya-muted">
                      {item.body}
                    </p>
                  </div>
                </motion.article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-[#0A1128] px-5 py-20 text-white sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-[#3dd6c6]">
              How it works
            </p>
            <h2 className="veya-brand mt-3 max-w-[14ch] text-4xl tracking-[-0.03em] sm:text-5xl">
              Four calm steps. No chaos.
            </h2>
          </Reveal>
          <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {[
              ["Consent", "Patient and doctor agree before recording begins."],
              ["Capture", "Live transcript with pause, stop, and uncertainty flags."],
              ["Approve", "Doctor corrects the draft care plan, then confirms."],
              ["Follow", "Reminders, family access, and Ask Veya — anytime."],
            ].map(([title, body], i) => (
              <Reveal key={title}>
                <div className="border-t border-white/15 pt-6">
                  <p className="text-sm font-bold text-[#3dd6c6]">Step {i + 1}</p>
                  <h3 className="mt-2 text-xl font-extrabold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Roles + languages */}
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
              Built for everyone in the room
            </p>
            <h2 className="veya-brand mt-3 text-4xl tracking-[-0.03em] text-[#0A1128] sm:text-5xl">
              Patients. Families. Doctors.
            </h2>
            <div className="mt-8 space-y-4">
              {[
                ["Patients", "Large type, mic-first UI, answers in your language."],
                ["Families", "Help with reminders without taking control forever."],
                ["Doctors", "Review transcripts, fix drafts, approve with confidence."],
              ].map(([title, body]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-[var(--veya-stroke)] bg-white px-5 py-4 shadow-[var(--veya-shadow)]"
                >
                  <p className="font-extrabold text-[#0A1128]">{title}</p>
                  <p className="mt-1 text-sm text-veya-muted">{body}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal>
            <div className="overflow-hidden rounded-[2rem] border border-[var(--veya-stroke)] bg-[linear-gradient(160deg,var(--veya-teal-soft),#ffffff)] shadow-[var(--veya-shadow-lift)]">
              <div
                aria-hidden
                className="relative flex h-44 items-end justify-center gap-3 px-6 pt-8 sm:h-52 sm:gap-4"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(32,196,178,0.22),transparent_55%)]" />
                {[
                  { label: "EN", h: "h-16 sm:h-20", delay: 0 },
                  { label: "தமிழ்", h: "h-24 sm:h-28", delay: 0.15 },
                  { label: "हिन्दी", h: "h-20 sm:h-24", delay: 0.3 },
                ].map((chip) => (
                  <motion.div
                    key={chip.label}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: chip.delay,
                    }}
                    className={`relative z-10 flex ${chip.h} min-w-[4.5rem] flex-col items-center justify-end rounded-2xl bg-white px-3 pb-3 pt-4 shadow-[var(--veya-shadow)] sm:min-w-[5.5rem]`}
                  >
                    <div className="mb-2 flex items-end gap-0.5">
                      {[8, 14, 10, 16, 9].map((bar, i) => (
                        <span
                          key={i}
                          className="w-1 rounded-full bg-veya-teal"
                          style={{ height: bar }}
                        />
                      ))}
                    </div>
                    <span className="veya-brand text-sm font-bold text-[#0A1128] sm:text-base">
                      {chip.label}
                    </span>
                  </motion.div>
                ))}
              </div>
              <div className="px-8 pb-8 sm:px-10 sm:pb-10">
                <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
                  Languages
                </p>
                <h3 className="veya-brand mt-3 text-3xl tracking-[-0.03em] text-[#0A1128]">
                  English · தமிழ் · हिन्दी
                </h3>
                <p className="mt-4 text-base leading-relaxed text-veya-muted">
                  Designed for real Indian speech: mixed languages, softer voices,
                  slower pacing, noisy clinics, and accents that should never be
                  treated as errors.
                </p>
                <div className="mt-8 flex flex-wrap gap-2">
                  {["Tamil-English", "Hindi-English", "Indian accents", "Demo mode"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white px-3.5 py-1.5 text-sm font-bold text-veya-teal-deep shadow-[var(--veya-shadow)]"
                      >
                        {tag}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-[var(--veya-stroke)] bg-white px-6 py-12 shadow-[var(--veya-shadow)] sm:px-12 sm:py-16">
          <Reveal>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
              Safety by design
            </p>
            <h2 className="veya-brand mt-3 max-w-[18ch] text-4xl tracking-[-0.03em] text-[#0A1128] sm:text-5xl">
              Communication support — not independent medical advice.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              "Consent before recording or sharing",
              "AI care plans are drafts until approved",
              "Never invent medicine, dosage, or diagnosis",
              "Uncertain audio is flagged, not silently fixed",
              "Ask Veya only uses approved instructions",
              "Original transcript always available for review",
            ].map((item) => (
              <Reveal key={item}>
                <div className="flex gap-3 rounded-2xl bg-[#f3faf8] px-4 py-4">
                  <span className="mt-0.5 text-veya-teal">✓</span>
                  <p className="font-semibold text-[#0A1128]">{item}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-veya-teal">
              FAQ
            </p>
            <h2 className="veya-brand mt-3 text-4xl tracking-[-0.03em] text-[#0A1128] sm:text-5xl">
              Questions, answered.
            </h2>
          </Reveal>
          <div className="mt-10 divide-y divide-[#0A1128]/08 border-y border-[#0A1128]/08">
            {faqs.map((item, i) => {
              const open = openFaq === i;
              return (
                <Reveal key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-start justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-lg font-extrabold tracking-[-0.02em] text-[#0A1128]">
                      {item.q}
                    </span>
                    <span className="mt-1 text-xl text-veya-teal">{open ? "−" : "+"}</span>
                  </button>
                  <motion.div
                    initial={false}
                    animate={{
                      height: open ? "auto" : 0,
                      opacity: open ? 1 : 0,
                      marginBottom: open ? 16 : 0,
                    }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-2 text-base leading-relaxed text-veya-muted">
                      {item.a}
                    </p>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-24 sm:px-8">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#0A1128] px-8 py-14 text-white sm:px-14 sm:py-20">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(61,214,198,0.35),transparent_70%)]" />
            <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,122,89,0.2),transparent_70%)]" />
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-[#3dd6c6]">
              Ready when you are
            </p>
            <h2 className="veya-brand mt-4 max-w-[14ch] text-4xl tracking-[-0.03em] sm:text-5xl">
              Start with a sample consultation in under three minutes.
            </h2>
            <p className="mt-4 max-w-xl text-base text-white/65">
              Demo mode is clearly labelled. Live voice works when your browser
              supports it. Nothing is faked as approved, synced, or recorded.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={start}
                className="rounded-full bg-white px-8 py-3.5 text-base font-extrabold text-[#0A1128] shadow-[0_16px_40px_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5"
              >
                Get started
              </button>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/50 px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo className="h-8 w-auto" />
            <p className="mt-3 max-w-sm text-sm text-veya-muted">
              Veya supports follow-through after care conversations. It does not
              replace a doctor.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm font-semibold text-veya-muted">
            <a href="#product" className="hover:text-veya-ink">
              Product
            </a>
            <a href="#how" className="hover:text-veya-ink">
              How it works
            </a>
            <a href="#safety" className="hover:text-veya-ink">
              Safety
            </a>
            <a href="#faq" className="hover:text-veya-ink">
              FAQ
            </a>
            <button type="button" onClick={start} className="hover:text-veya-ink">
              Get started
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
