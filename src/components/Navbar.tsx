"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, ShieldCheck, X } from "lucide-react";

interface NavbarProps {
  companyName: string;
  ctaText: string;
}

const NAV_LINKS = [
  { label: "About Us", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Why Choose Us", href: "#why-choose-us" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({ companyName, ctaText }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0a09]/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          className="group flex items-center gap-3 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-gradient-to-br from-amber-500/20 to-amber-900/20 text-amber-400 transition-transform duration-200 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M3 21h18" />
              <path d="M5 21V7l7-4 7 4v14" />
              <path d="M9 21v-6h6v6" />
              <path d="M9 10h.01M15 10h.01" />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-extrabold tracking-[0.14em] uppercase text-white sm:text-base">
              {companyName}
            </span>
            <span className="block text-[10px] font-medium tracking-widest uppercase text-amber-400/80">
              Construction &amp; Development
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-zinc-300 transition-colors duration-200 hover:text-amber-400 focus-visible:outline-none focus-visible:text-amber-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition-all duration-200 hover:border-amber-500/50 hover:text-amber-300 lg:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
            Admin Portal
          </Link>

          <a
            href="#contact"
            className="hidden items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 transition-all duration-200 hover:border-amber-400 hover:bg-amber-500 hover:text-zinc-950 sm:inline-flex"
          >
            <span>{ctaText}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-zinc-200 transition-colors hover:border-amber-500/50 hover:text-white md:hidden"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div className="border-t border-white/10 bg-[#12100e] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 hover:text-amber-400"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-amber-300 transition-colors hover:bg-white/5"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Portal
            </Link>
            <a
              href="#contact"
              onClick={() => setDrawerOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-amber-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-amber-500"
            >
              <span>{ctaText}</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
