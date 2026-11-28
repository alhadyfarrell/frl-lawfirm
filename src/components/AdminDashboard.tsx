"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Download,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import type { CompanyProfile, InquiryItem } from "@/db/schema";

interface InquiriesResponse {
  items: InquiryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: Record<string, number>;
}

const STATUS_OPTIONS = ["All", "New", "Reviewed", "Replied", "Archived"] as const;
const ITEM_STATUSES = ["New", "Reviewed", "Replied", "Archived"] as const;

function statusBadgeStyle(status: string): string {
  switch (status) {
    case "New":
      return "bg-amber-100 text-amber-900 border-amber-300";
    case "Reviewed":
      return "bg-sky-100 text-sky-900 border-sky-300";
    case "Replied":
      return "bg-emerald-100 text-emerald-900 border-emerald-300";
    default:
      return "bg-zinc-100 text-zinc-700 border-zinc-300";
  }
}

export default function AdminDashboard({
  initialAuthenticated,
  initialProfile,
}: {
  initialAuthenticated: boolean;
  initialProfile: CompanyProfile;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<"inquiries" | "profile">("inquiries");

  // Inquiries state + in-memory client cache
  const cacheRef = useRef<Map<string, InquiriesResponse>>(new Map());
  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [page, setPage] = useState(1);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [inquiriesError, setInquiriesError] = useState<string | null>(null);
  const [data, setData] = useState<InquiriesResponse>({
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    summary: { All: 0, New: 0, Reviewed: 0, Replied: 0, Archived: 0 },
  });

  // Toast state (replaces browser alert/confirm)
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Company profile editor state
  const [profileForm, setProfileForm] = useState({
    companyName: initialProfile.companyName,
    tagline: initialProfile.tagline,
    heroHeadline: initialProfile.heroHeadline,
    heroIntro: initialProfile.heroIntro,
    heroCtaText: initialProfile.heroCtaText,
    aboutHeading: initialProfile.aboutHeading,
    aboutIntro: initialProfile.aboutIntro,
    aboutCapability: initialProfile.aboutCapability,
    registeredAddress: initialProfile.registeredAddress,
    registrationNumber: initialProfile.registrationNumber,
    contactEmail: initialProfile.contactEmail,
    contactPhone: initialProfile.contactPhone,
    officeHours: initialProfile.officeHours,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
  }, []);

  const loadInquiries = useCallback(
    async (
      targetPage: number,
      targetStatus: string,
      targetQuery: string,
      bypassCache = false
    ) => {
      const cacheKey = `${targetPage}|${targetStatus}|${targetQuery}`;
      if (!bypassCache && cacheRef.current.has(cacheKey)) {
        setData(cacheRef.current.get(cacheKey)!);
        return;
      }

      setLoadingInquiries(true);
      setInquiriesError(null);
      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: "10",
          status: targetStatus,
          q: targetQuery,
        });
        const response = await fetch(`/api/inquiries?${params.toString()}`, {
          cache: "no-store",
        });
        if (response.status === 401) {
          setAuthenticated(false);
          return;
        }
        const json = (await response.json()) as InquiriesResponse & { error?: string };
        if (!response.ok) {
          setInquiriesError(json.error || "Failed to load inquiries.");
          return;
        }
        cacheRef.current.set(cacheKey, json);
        setData(json);
      } catch {
        setInquiriesError("Network error while loading inquiries.");
      } finally {
        setLoadingInquiries(false);
      }
    },
    []
  );

  useEffect(() => {
    if (authenticated && activeTab === "inquiries") {
      void loadInquiries(page, statusFilter, appliedQuery);
    }
  }, [authenticated, activeTab, page, statusFilter, appliedQuery, loadInquiries]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loginLoading) return;
    setLoginLoading(true);
    setLoginError(null);

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: String(password) }),
      });
      const result = (await response.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!response.ok || !result.authenticated) {
        setLoginError(result.error || "Authentication failed.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setLoginError("Network error during sign-in.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    cacheRef.current.clear();
    setAuthenticated(false);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setAppliedQuery(searchInput.trim());
  }

  async function handleStatusChange(id: number, nextStatus: string) {
    const previousData = data;
    // Optimistic UI update
    const updatedItems = data.items.map((item) =>
      item.id === id ? { ...item, status: nextStatus } : item
    );
    setData({ ...data, items: updatedItems });
    cacheRef.current.clear();

    try {
      const response = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) {
        setData(previousData);
        showToast("error", "Could not update inquiry status.");
        return;
      }
      showToast("success", `Inquiry status updated to ${nextStatus}.`);
      await loadInquiries(page, statusFilter, appliedQuery, true);
    } catch {
      setData(previousData);
      showToast("error", "Network error updating inquiry status.");
    }
  }

  async function handleDeleteInquiry(id: number) {
    const previousData = data;
    setConfirmDeleteId(null);
    setData({
      ...data,
      items: data.items.filter((item) => item.id !== id),
    });
    cacheRef.current.clear();

    try {
      const response = await fetch(`/api/inquiries/${id}`, { method: "DELETE" });
      if (!response.ok) {
        setData(previousData);
        showToast("error", "Unable to delete inquiry.");
        return;
      }
      showToast("success", "Inquiry permanently deleted.");
      await loadInquiries(page, statusFilter, appliedQuery, true);
    } catch {
      setData(previousData);
      showToast("error", "Network error deleting inquiry.");
    }
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);

    try {
      const response = await fetch("/api/company", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      if (!response.ok) {
        showToast("error", "Unable to save company profile updates.");
        return;
      }
      showToast("success", "Company profile saved and published live.");
    } catch {
      showToast("error", "Network error saving company profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0b0a09] px-4 py-16 text-white flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border border-amber-500/25 bg-[#14110e] p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-400">
              <Lock className="h-5 w-5" />
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Website
            </Link>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-white">
            Admin Portal Sign In
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Sign in to manage client inquiries and corporate registration details for{" "}
            {initialProfile.companyName}.
          </p>

          {loginError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/50 p-3.5 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold tracking-wider uppercase text-zinc-300"
              >
                Administrator Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-600 px-5 py-3 text-sm font-bold text-white transition-all hover:bg-amber-500 disabled:opacity-60"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5f2] text-zinc-900">
      <header className="border-b border-zinc-200 bg-[#0b0a09] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-400">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-sm font-extrabold tracking-wider uppercase sm:text-base">
                {profileForm.companyName} · Admin Console
              </h1>
              <p className="text-xs text-zinc-400">
                Neon PostgreSQL (Singapore) · Real-Time Operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:border-amber-400/50 hover:text-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 hover:bg-red-500/20 hover:border-red-400/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {toast && (
          <div
            role="status"
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              toast.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900"
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs font-bold uppercase tracking-wider opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Compact 3-Column Metric Cards */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
            <p className="text-[11px] font-bold tracking-wider uppercase text-zinc-500">
              Total Inquiries
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-zinc-900 sm:text-3xl">
              {data.summary.All ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm sm:p-5">
            <p className="text-[11px] font-bold tracking-wider uppercase text-amber-800">
              New Pending
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-900 sm:text-3xl">
              {data.summary.New ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm sm:p-5">
            <p className="text-[11px] font-bold tracking-wider uppercase text-emerald-800">
              Reviewed &amp; Replied
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-emerald-900 sm:text-3xl">
              {(data.summary.Reviewed ?? 0) + (data.summary.Replied ?? 0)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("inquiries")}
              className={`rounded-full px-5 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                activeTab === "inquiries"
                  ? "bg-zinc-900 text-white"
                  : "bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100"
              }`}
            >
              Client Inquiries
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`rounded-full px-5 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                activeTab === "profile"
                  ? "bg-zinc-900 text-white"
                  : "bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100"
              }`}
            >
              Company Details &amp; Copy
            </button>
          </div>

          {activeTab === "inquiries" && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadInquiries(page, statusFilter, appliedQuery, true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingInquiries ? "animate-spin" : ""}`}
                />
                Refresh Data
              </button>
              <a
                href={`/api/inquiries?format=csv&status=${encodeURIComponent(
                  statusFilter
                )}&q=${encodeURIComponent(appliedQuery)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </a>
            </div>
          )}
        </div>

        {activeTab === "inquiries" ? (
          <div className="mt-6 space-y-5">
            {/* Search & Status Filter Controls */}
            <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-1 items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search ticket ID, client name, email, or service..."
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 focus:border-amber-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold tracking-wider uppercase text-white hover:bg-zinc-800"
                >
                  Search
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {STATUS_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setPage(1);
                      setStatusFilter(option);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      statusFilter === option
                        ? "bg-amber-600 text-white"
                        : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {inquiriesError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {inquiriesError}
              </div>
            )}

            {/* Responsive Multi-Tier Readable Table */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-bold tracking-wider uppercase text-zinc-500">
                      <th className="px-4 py-3.5">Ticket &amp; Date</th>
                      <th className="px-4 py-3.5">Client Contact</th>
                      <th className="px-4 py-3.5">Service &amp; Scope</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {loadingInquiries && data.items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-12 text-center text-sm text-zinc-500"
                        >
                          Loading inquiries from Neon PostgreSQL...
                        </td>
                      </tr>
                    ) : data.items.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-12 text-center text-sm text-zinc-500"
                        >
                          No inquiries match the current search or filter.
                        </td>
                      </tr>
                    ) : (
                      data.items.map((item) => (
                        <tr
                          key={item.id}
                          className="align-top transition-colors hover:bg-amber-50/30"
                        >
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className="inline-block rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                              {item.ticketCode}
                            </span>
                            <p className="mt-1.5 text-xs text-zinc-500">
                              {new Date(item.createdAt).toLocaleString("en-GB", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-bold text-zinc-900">{item.fullName}</p>
                            <p className="mt-0.5 text-xs text-zinc-600">{item.email}</p>
                            <p className="mt-0.5 text-xs text-zinc-500">{item.phone}</p>
                          </td>
                          <td className="px-4 py-4 max-w-md">
                            <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
                              {item.serviceInterest}
                            </span>
                            <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-zinc-700">
                              {item.message}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <select
                              aria-label={`Update status for ${item.ticketCode}`}
                              value={item.status}
                              onChange={(e) =>
                                handleStatusChange(item.id, e.target.value)
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${statusBadgeStyle(
                                item.status
                              )}`}
                            >
                              {ITEM_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-4 py-4 text-right">
                            {confirmDeleteId === item.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteInquiry(item.id)}
                                  className="rounded bg-red-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded border border-zinc-300 px-2 py-1 text-xs font-semibold text-zinc-600 hover:bg-zinc-100"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                aria-label={`Delete inquiry ${item.ticketCode}`}
                                className="inline-flex items-center justify-center rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                <span>
                  Page <strong>{data.pagination.page}</strong> of{" "}
                  <strong>{data.pagination.totalPages}</strong> ({data.pagination.total}{" "}
                  total records)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-45"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                    }
                    className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 space-y-6"
          >
            <div>
              <h2 className="text-xl font-extrabold text-zinc-900">
                Corporate Details &amp; Website Copy
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Updates saved here immediately reflect across the live 5-section website.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.companyName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, companyName: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Company Registration Number
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.registrationNumber}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      registrationNumber: e.target.value,
                    })
                  }
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Contact Email
                </label>
                <input
                  type="email"
                  required
                  value={profileForm.contactEmail}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, contactEmail: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Contact Telephone
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.contactPhone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, contactPhone: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Registered Office Address
              </label>
              <input
                type="text"
                required
                value={profileForm.registeredAddress}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, registeredAddress: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Operating Hours
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.officeHours}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, officeHours: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Hero CTA Button Label
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.heroCtaText}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, heroCtaText: e.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Hero Headline
              </label>
              <input
                type="text"
                required
                value={profileForm.heroHeadline}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, heroHeadline: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                Hero Introduction
              </label>
              <textarea
                rows={3}
                required
                value={profileForm.heroIntro}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, heroIntro: e.target.value })
                }
                className="mt-2 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-500 disabled:opacity-60"
              >
                {savingProfile ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <span>Save &amp; Publish Profile</span>
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
