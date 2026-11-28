import { asc } from "drizzle-orm";
import { db } from "./index";
import {
  advantagesTable,
  companyProfileTable,
  servicesTable,
} from "./schema";

const DEFAULT_PROFILE = {
  companyName: "FRL Construction Ltd",
  tagline: "For discerning residential & commercial clients",
  heroHeadline: "PRECISION BUILT. DELIVERED WITH CERTAINTY.",
  heroIntro:
    "Full-scope construction, structural alterations, renovations, and property development—planned, costed, and delivered on schedule by one accountable engineering team.",
  heroCtaText: "Request a Consultation",
  aboutHeading: "ENGINEERED FOR CERTAINTY FROM GROUNDWORK TO HANDOVER",
  aboutIntro:
    "FRL Construction Ltd is a multidisciplinary building and property development partner trusted across complex domestic and commercial commissions. We combine hands-on site leadership with disciplined quantity surveying so every structure is delivered safely, transparently, and to architectural specification.",
  aboutCapability:
    "From single-residence structural extensions and luxury refurbishments to commercial fit-outs and ground-up developments, our in-house planners, structural engineers, and site managers eliminate fragmented contracting and cost surprises.",
  registeredAddress:
    "Meridian House, Suite 402, 88 Bishopsgate, London EC2N 4AG, United Kingdom",
  registrationNumber: "Company Reg. No. 14829310",
  contactEmail: "enquiries@frlconstruction.com",
  contactPhone: "+44 20 7946 0821",
  officeHours: "Monday – Friday, 08:00 – 18:00",
};

const DEFAULT_SERVICES = [
  {
    sortOrder: 1,
    title: "Full-Scope Construction",
    categoryTag: "Turnkey Build",
    summary:
      "End-to-end execution from site enabling works and deep foundations to structural envelope, MEP commissioning, and architectural finishes.",
    highlights: JSON.stringify([
      "Site clearance, groundwork & substructure engineering",
      "Primary steel, reinforced concrete & timber framing",
      "Complete building envelope, interiors & statutory sign-off",
    ]),
    iconKey: "building",
    isActive: true,
  },
  {
    sortOrder: 2,
    title: "Residential & Commercial Projects",
    categoryTag: "Dual Sector",
    summary:
      "Bespoke private residences, multi-unit housing, executive offices, retail units, and light-industrial facilities built for operational longevity.",
    highlights: JSON.stringify([
      "Custom homes & high-specification apartment builds",
      "Commercial office fit-outs & retail space delivery",
      "Strict compliance with acoustic, fire & safety codes",
    ]),
    iconKey: "layers",
    isActive: true,
  },
  {
    sortOrder: 3,
    title: "Renovations & Refurbishments",
    categoryTag: "Modernization",
    summary:
      "Transformative interior and exterior upgrades that revitalize ageing properties, optimize thermal efficiency, and elevate architectural appeal.",
    highlights: JSON.stringify([
      "Full strip-out, reconfiguration & structural repair",
      "Mechanical, electrical & energy-efficiency upgrades",
      "Bespoke joinery, stone, glazing & high-grade finishes",
    ]),
    iconKey: "hammer",
    isActive: true,
  },
  {
    sortOrder: 4,
    title: "Structural Alterations & Building Extensions",
    categoryTag: "Structural",
    summary:
      "Precision load-bearing modifications, rear and side additions, loft conversions, and multi-storey extensions engineered with minimal disruption.",
    highlights: JSON.stringify([
      "Load-bearing wall removals & structural steelwork",
      "Single and multi-storey architectural extensions",
      "Temporary works control & neighbour-safe sequencing",
    ]),
    iconKey: "compass",
    isActive: true,
  },
  {
    sortOrder: 5,
    title: "Property Development",
    categoryTag: "Asset Value",
    summary:
      "Strategic land-to-asset execution combining feasibility assessment, planning coordination, and build delivery to maximize commercial return.",
    highlights: JSON.stringify([
      "Site appraisal, yield modelling & development staging",
      "Multi-plot residential and mixed-use construction",
      "Market-ready handover packages with full warranties",
    ]),
    iconKey: "trending",
    isActive: true,
  },
  {
    sortOrder: 6,
    title: "Costing, Planning & Project Management",
    categoryTag: "Governance",
    summary:
      "Transparent pre-construction budgeting, critical-path scheduling, and rigorous site coordination that protect your capital and timeline.",
    highlights: JSON.stringify([
      "Detailed bills of quantities & value engineering",
      "Programme scheduling & procurement risk control",
      "Weekly client reporting & single-point accountability",
    ]),
    iconKey: "clipboard",
    isActive: true,
  },
];

const DEFAULT_ADVANTAGES = [
  {
    sortOrder: 1,
    title: "Professional Project Delivery",
    description:
      "Every commission runs to an agreed programme with weekly progress milestones, proactive risk mitigation, and dependable handover dates.",
    metricLabel: "98% On-Time Handover",
    iconKey: "award",
  },
  {
    sortOrder: 2,
    title: "Domestic & Commercial Expertise",
    description:
      "Proven technical command across bespoke residential builds, complex urban refurbishments, and regulated commercial premises.",
    metricLabel: "Dual-Sector Mastery",
    iconKey: "briefcase",
  },
  {
    sortOrder: 3,
    title: "Comprehensive End-to-End Service",
    description:
      "One unified team handles costing, structural engineering, trade execution, and statutory sign-off—eliminating contractor finger-pointing.",
    metricLabel: "Single Accountability",
    iconKey: "shield",
  },
  {
    sortOrder: 4,
    title: "Structured Site Coordination",
    description:
      "Tight orchestration between architects, structural consultants, suppliers, and specialist trades keeps sites clean, safe, and productive.",
    metricLabel: "Zero Trade Friction",
    iconKey: "workflow",
  },
  {
    sortOrder: 5,
    title: "Uncompromising Focus on Quality",
    description:
      "Multi-stage quality inspections, certified structural materials, and refined finishing tolerances ensure durability that outlasts trends.",
    metricLabel: "ISO-Grade QA Checks",
    iconKey: "check",
  },
];

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const existingProfiles = await db
    .select()
    .from(companyProfileTable)
    .orderBy(asc(companyProfileTable.id))
    .limit(1);

  if (existingProfiles.length === 0) {
    await db.insert(companyProfileTable).values(DEFAULT_PROFILE);
  }

  const existingServices = await db
    .select()
    .from(servicesTable)
    .orderBy(asc(servicesTable.sortOrder))
    .limit(1);

  if (existingServices.length === 0) {
    await db
      .insert(servicesTable)
      .values(DEFAULT_SERVICES)
      .onConflictDoNothing({ target: servicesTable.sortOrder });
  }

  const existingAdvantages = await db
    .select()
    .from(advantagesTable)
    .orderBy(asc(advantagesTable.sortOrder))
    .limit(1);

  if (existingAdvantages.length === 0) {
    await db
      .insert(advantagesTable)
      .values(DEFAULT_ADVANTAGES)
      .onConflictDoNothing({ target: advantagesTable.sortOrder });
  }
}

export async function ensureDatabaseSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

export async function getSiteData() {
  await ensureDatabaseSeeded();

  const [profiles, services, advantages] = await Promise.all([
    db.select().from(companyProfileTable).orderBy(asc(companyProfileTable.id)).limit(1),
    db.select().from(servicesTable).orderBy(asc(servicesTable.sortOrder)),
    db.select().from(advantagesTable).orderBy(asc(advantagesTable.sortOrder)),
  ]);

  return {
    profile: profiles[0],
    services: services.filter((s) => s.isActive),
    advantages,
  };
}
