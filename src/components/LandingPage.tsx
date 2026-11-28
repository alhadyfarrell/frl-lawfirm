import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Hammer,
  Layers,
  ShieldCheck,
  TrendingUp,
  Workflow,
} from "lucide-react";
import type { AdvantageItem, CompanyProfile, ServiceItem } from "@/db/schema";
import Navbar from "./Navbar";
import ContactSection from "./ContactSection";

interface LandingPageProps {
  profile: CompanyProfile;
  services: ServiceItem[];
  advantages: AdvantageItem[];
}

function getServiceIcon(iconKey: string) {
  switch (iconKey) {
    case "building":
      return <Building2 className="h-5 w-5" />;
    case "layers":
      return <Layers className="h-5 w-5" />;
    case "hammer":
      return <Hammer className="h-5 w-5" />;
    case "compass":
      return <Compass className="h-5 w-5" />;
    case "trending":
      return <TrendingUp className="h-5 w-5" />;
    default:
      return <ClipboardCheck className="h-5 w-5" />;
  }
}

function getAdvantageIcon(iconKey: string) {
  switch (iconKey) {
    case "award":
      return <Award className="h-5 w-5" />;
    case "briefcase":
      return <Briefcase className="h-5 w-5" />;
    case "shield":
      return <ShieldCheck className="h-5 w-5" />;
    case "workflow":
      return <Workflow className="h-5 w-5" />;
    default:
      return <CheckCircle2 className="h-5 w-5" />;
  }
}

function parseHighlights(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

const WORK_APPROACH_STEPS = [
  {
    phase: "STAGE 01 · PRE-CONSTRUCTION",
    title: "Feasibility, Costing & Programme Planning",
    description:
      "Detailed site assessment, transparent bills of quantities, and realistic schedule sequencing before groundwork begins.",
  },
  {
    phase: "STAGE 02 · ENGINEERING & COMPLIANCE",
    title: "Structural Design & Statutory Alignment",
    description:
      "Coordinated structural calculations, temporary works planning, and building regulation approvals managed seamlessly.",
  },
  {
    phase: "STAGE 03 · SITE EXECUTION",
    title: "Disciplined Trade & Material Coordination",
    description:
      "Dedicated site management overseeing specialist trades, supply-chain deliveries, and weekly progress milestones.",
  },
  {
    phase: "STAGE 04 · COMPLETION",
    title: "Multi-Point Quality Assurance & Handover",
    description:
      "Rigorous snagging inspections, MEP commissioning, and complete compliance documentation at project handover.",
  },
];

export default function LandingPage({
  profile,
  services,
  advantages,
}: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900">
      <Navbar companyName={profile.companyName} ctaText={profile.heroCtaText} />

      <main className="flex-1">
        {/* SECTION 1: HOMEPAGE / HERO */}
        <section
          id="hero"
          className="relative overflow-hidden bg-bronze-radial text-white"
        >
          <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-70" />

          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              {/* Left Narrative Column */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-950/50 px-4 py-1.5 text-xs font-semibold tracking-wide text-amber-200 backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span>{profile.tagline}</span>
                </div>

                <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight uppercase text-white sm:text-5xl lg:text-[3.35rem]">
                  {profile.heroHeadline}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                  {profile.heroIntro}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-amber-600 to-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-amber-950/50 transition-all duration-200 hover:brightness-110 hover:translate-y-[-1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <span>{profile.heroCtaText}</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-amber-700">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </a>

                  <a
                    href="#services"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-zinc-100 transition-all duration-200 hover:border-amber-400/50 hover:bg-white/10"
                  >
                    Explore Our 6 Services
                  </a>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-white/10 pt-7 text-xs text-zinc-300 sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <span className="font-medium">
                      Domestic &amp; Commercial Delivery
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <span className="font-medium">{profile.registrationNumber}</span>
                  </div>
                </div>
              </div>

              {/* Right Visual Banner + Floating Dark Metric Cards (Reference Aesthetic) */}
              <div className="relative lg:col-span-6">
                <div className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-zinc-950 shadow-2xl shadow-black/70">
                  <Image
                    src="/images/hero-construction.jpg"
                    alt={`${profile.companyName} commercial and residential construction site`}
                    width={1200}
                    height={675}
                    priority
                    className="h-[340px] w-full object-cover object-center sm:h-[420px]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-[#0b0a09]/25 to-transparent" />

                  {/* Top Floating Pill */}
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/95 px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase text-zinc-900 shadow-lg">
                    <span className="h-2 w-2 rounded-full bg-amber-600" />
                    Full-Scope Contracting
                  </div>

                  {/* Bottom Left Floating Dark Metric Card */}
                  <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 gap-3 sm:right-auto sm:w-[340px]">
                    <div className="rounded-xl border border-amber-400/25 bg-[#14100d]/90 p-3.5 backdrop-blur-md">
                      <p className="text-2xl font-extrabold text-white">98%</p>
                      <p className="mt-0.5 text-[11px] font-semibold tracking-wider uppercase text-amber-300">
                        On-Schedule Handover
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-400/25 bg-[#14100d]/90 p-3.5 backdrop-blur-md">
                      <p className="text-2xl font-extrabold text-white">6 Core</p>
                      <p className="mt-0.5 text-[11px] font-semibold tracking-wider uppercase text-amber-300">
                        Integrated Services
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: ABOUT US */}
        <section id="about" className="bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              {/* Company Intro & Capabilities */}
              <div className="lg:col-span-6">
                <span className="inline-flex items-center rounded-full border border-amber-600/25 bg-amber-50 px-4 py-1 text-xs font-bold tracking-wider uppercase text-amber-800">
                  About Us
                </span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight uppercase text-zinc-900 sm:text-4xl">
                  {profile.aboutHeading}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-zinc-600">
                  {profile.aboutIntro}
                </p>
                <p className="mt-4 text-base leading-relaxed text-zinc-600">
                  {profile.aboutCapability}
                </p>

                <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-sm">
                  <Image
                    src="/images/about-construction.jpg"
                    alt="Engineers reviewing structural blueprints on construction site"
                    width={1000}
                    height={750}
                    className="h-64 w-full object-cover sm:h-72"
                  />
                </div>
              </div>

              {/* Work Approach Vertical Timeline (Inspired by Reference Top-Right Timeline) */}
              <div className="lg:col-span-6 lg:pl-6">
                <div className="rounded-2xl border border-zinc-200/90 bg-[#f9f8f6] p-6 sm:p-8">
                  <div className="mb-8">
                    <span className="text-xs font-bold tracking-widest uppercase text-amber-700">
                      Our Work Approach
                    </span>
                    <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-zinc-900">
                      How Every Project Moves From Concept to Completion
                    </h3>
                  </div>

                  <div className="relative space-y-8 pl-7 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-[2px] before:bg-gradient-to-b before:from-amber-500 before:via-amber-400/70 before:to-amber-200">
                    {WORK_APPROACH_STEPS.map((step) => (
                      <div key={step.phase} className="relative">
                        <span className="absolute -left-7 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-amber-500 bg-white shadow-sm">
                          <span className="h-2 w-2 rounded-full bg-amber-600" />
                        </span>
                        <span className="inline-block rounded bg-amber-600 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-white">
                          {step.phase}
                        </span>
                        <h4 className="mt-2 text-lg font-bold text-zinc-900">
                          {step.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: OUR SERVICES (6 CORE SERVICES) */}
        <section id="services" className="bg-[#f7f5f2] py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center rounded-full border border-amber-600/25 bg-amber-600/10 px-4 py-1 text-xs font-bold tracking-wider uppercase text-amber-800">
                Our Services
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight uppercase text-zinc-900 sm:text-4xl">
                Six Integrated Construction Capabilities
              </h2>
              <p className="mt-3 text-base leading-relaxed text-zinc-600">
                From structural engineering and residential extensions to commercial developments and full project governance, we deliver every discipline under one roof.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => {
                const bullets = parseHighlights(service.highlights);
                return (
                  <article
                    key={service.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-amber-400/70 hover:shadow-lg"
                  >
                    {/* Card Header Meta */}
                    <div className="flex items-center justify-between px-6 pt-6 pb-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700 transition-colors duration-200 group-hover:bg-amber-600 group-hover:text-white">
                        {getServiceIcon(service.iconKey)}
                      </div>
                      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-zinc-600">
                        0{index + 1} · {service.categoryTag}
                      </span>
                    </div>

                    {/* Solid Orange/Amber Accent Bar (Inspired by Reference Result Cards) */}
                    <div className="bg-gradient-to-r from-amber-600 to-orange-500 px-6 py-3">
                      <h3 className="text-base font-extrabold tracking-tight text-white">
                        {service.title}
                      </h3>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <p className="text-sm leading-relaxed text-zinc-600">
                          {service.summary}
                        </p>

                        {bullets.length > 0 && (
                          <ul className="mt-5 space-y-2.5 border-t border-zinc-100 pt-4">
                            {bullets.map((bullet) => (
                              <li
                                key={bullet}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-700 sm:text-sm"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-6 pt-2">
                        <a
                          href="#contact"
                          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase text-amber-700 transition-colors hover:text-amber-900"
                        >
                          <span>Enquire about this service</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: WHY CHOOSE US */}
        <section
          id="why-choose-us"
          className="relative overflow-hidden bg-bronze-radial py-20 text-white sm:py-24"
        >
          <div className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center rounded-full border border-amber-400/30 bg-amber-950/50 px-4 py-1 text-xs font-bold tracking-wider uppercase text-amber-200">
                  Why Choose Us
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight uppercase text-white sm:text-4xl">
                  Built on Accountability, Technical Depth &amp; Lasting Quality
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base">
                Clients partner with {profile.companyName} because predictable delivery, cost discipline, and build integrity matter from day one.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {advantages.map((item, idx) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border border-amber-500/20 bg-[#14100d]/85 p-6 backdrop-blur-md transition-all duration-200 hover:border-amber-400/50 hover:bg-[#1a1410] ${
                    idx === 4 ? "md:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-400">
                      {getAdvantageIcon(item.iconKey)}
                    </span>
                    <span className="rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-amber-200">
                      {item.metricLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                    {item.description}
                  </p>
                </div>
              ))}

              {/* Direct Action Card balancing 6th slot on desktop grid */}
              <div className="flex flex-col justify-between rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-600/25 via-amber-900/25 to-[#14100d] p-6">
                <div>
                  <span className="text-xs font-bold tracking-widest uppercase text-amber-300">
                    Ready to Begin?
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold text-white">
                    Book a Pre-Construction Consultation
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                    Speak directly with our project leadership regarding feasibility, structural scope, and clear cost planning.
                  </p>
                </div>
                <div className="mt-6">
                  <a
                    href="#contact"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-400"
                  >
                    <span>Contact Our Desk</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: CONTACT US */}
        <ContactSection profile={profile} services={services} />
      </main>

      {/* OFFICIAL COMPANY FOOTER */}
      <footer className="border-t border-white/10 bg-[#0b0a09] text-zinc-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="text-base font-extrabold tracking-[0.14em] uppercase text-white">
                {profile.companyName}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Full-scope domestic and commercial construction, structural alterations, renovations, property development, and turnkey project management.
              </p>
              <p className="mt-4 font-mono text-xs text-amber-400">
                {profile.registrationNumber}
              </p>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-bold tracking-widest uppercase text-zinc-400">
                Registered Office
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {profile.registeredAddress}
              </p>
              <p className="mt-2 text-sm text-zinc-400">
                {profile.contactEmail} · {profile.contactPhone}
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-widest uppercase text-zinc-400">
                Navigation
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href="#hero" className="hover:text-amber-400 transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-amber-400 transition-colors">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#services" className="hover:text-amber-400 transition-colors">
                    Our Services
                  </a>
                </li>
                <li>
                  <a
                    href="#why-choose-us"
                    className="hover:text-amber-400 transition-colors"
                  >
                    Why Choose Us
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-amber-400 transition-colors">
                    Contact Us
                  </a>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
            <p>
              &copy; {new Date().getFullYear()} {profile.companyName}. All rights reserved.
            </p>
            <p>{profile.registrationNumber} · Registered Construction Enterprise</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
