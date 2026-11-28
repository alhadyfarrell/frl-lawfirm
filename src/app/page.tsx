import { Suspense } from "react";
import { connection } from "next/server";
import { getSiteData } from "@/db/seed";
import LandingPage from "@/components/LandingPage";

async function SiteContent() {
  await connection();
  const { profile, services, advantages } = await getSiteData();

  return (
    <LandingPage
      profile={profile}
      services={services}
      advantages={advantages}
    />
  );
}

function PageLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#0b0a09] text-white flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
        <p className="text-xs font-semibold tracking-widest uppercase text-amber-300">
          Loading FRL Construction Ltd...
        </p>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <SiteContent />
    </Suspense>
  );
}
