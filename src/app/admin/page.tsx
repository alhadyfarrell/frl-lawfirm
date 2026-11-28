import { Suspense } from "react";
import { connection } from "next/server";
import { getSiteData } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminDashboard from "@/components/AdminDashboard";

async function AdminContent() {
  await connection();
  const [authenticated, siteData] = await Promise.all([
    isAdminAuthenticated(),
    getSiteData(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={authenticated}
      initialProfile={siteData.profile}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0b0a09] text-white flex items-center justify-center text-xs font-semibold tracking-widest uppercase text-amber-300">
          Loading Admin Console...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
