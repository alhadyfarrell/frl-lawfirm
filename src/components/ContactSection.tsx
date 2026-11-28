"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileBadge2,
  Mail,
  MapPin,
  Phone,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { CompanyProfile, ServiceItem } from "@/db/schema";

interface ContactSectionProps {
  profile: CompanyProfile;
  services: ServiceItem[];
}

interface SubmissionSuccess {
  ticketCode: string;
  fullName: string;
}

export default function ContactSection({ profile, services }: ContactSectionProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceInterest, setServiceInterest] = useState(
    services[0]?.title || "Full-Scope Construction"
  );
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<SubmissionSuccess | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const payload = {
      fullName: String(fullName).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      serviceInterest: String(serviceInterest).trim(),
      message: String(message).trim(),
    };

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        error?: string;
        inquiry?: { ticketCode: string };
      };

      if (!response.ok || !result.inquiry) {
        setErrorMessage(
          result.error || "Unable to submit your inquiry. Please verify your entries."
        );
        return;
      }

      setSuccessInfo({
        ticketCode: result.inquiry.ticketCode,
        fullName: payload.fullName,
      });
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch {
      setErrorMessage(
        "Network error while sending your inquiry. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="bg-[#f7f5f2] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-amber-600/25 bg-amber-600/10 px-4 py-1 text-xs font-bold tracking-wider uppercase text-amber-800">
            Contact Us
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight uppercase text-zinc-900 sm:text-4xl">
            Discuss Your Next Project With Our Team
          </h2>
          <p className="mt-3 text-base leading-relaxed text-zinc-600">
            Share your project brief, timeline, or tender documentation. Our estimating and engineering desk responds within one business day.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Official Corporate Details Card */}
          <div className="lg:col-span-5 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm sm:p-8">
            <div className="border-b border-zinc-100 pb-5">
              <span className="text-xs font-bold tracking-widest uppercase text-amber-700">
                Corporate Headquarters
              </span>
              <h3 className="mt-1.5 flex items-center gap-2.5 text-xl font-extrabold text-zinc-900">
                <Building2 className="h-5 w-5 shrink-0 text-amber-600" />
                <span>{profile.companyName}</span>
              </h3>
            </div>

            <dl className="mt-6 space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-xs font-bold tracking-wider uppercase text-zinc-500">
                    Registered Office Address
                  </dt>
                  <dd className="mt-1 font-medium leading-relaxed text-zinc-800">
                    {profile.registeredAddress}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <FileBadge2 className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-xs font-bold tracking-wider uppercase text-zinc-500">
                    Company Registration Number
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-zinc-900">
                    {profile.registrationNumber}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-xs font-bold tracking-wider uppercase text-zinc-500">
                    Email Enquiries
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${profile.contactEmail}`}
                      className="font-semibold text-zinc-900 transition-colors hover:text-amber-700"
                    >
                      {profile.contactEmail}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-xs font-bold tracking-wider uppercase text-zinc-500">
                    Direct Telephone
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`tel:${profile.contactPhone.replace(/\s+/g, "")}`}
                      className="font-semibold text-zinc-900 transition-colors hover:text-amber-700"
                    >
                      {profile.contactPhone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-xs font-bold tracking-wider uppercase text-zinc-500">
                    Operating Hours
                  </dt>
                  <dd className="mt-1 font-medium text-zinc-800">
                    {profile.officeHours}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Interactive Inquiry Form */}
          <div className="lg:col-span-7 rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-zinc-900">
                  Project Consultation Form
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  All submissions are logged with a tracked reference ticket.
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                24-Hour Response Desk
              </span>
            </div>

            {successInfo && (
              <div
                role="status"
                className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50/90 p-5 text-emerald-950"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="flex-1">
                    <p className="font-bold text-emerald-900">
                      Inquiry Received — Thank You, {successInfo.fullName}
                    </p>
                    <p className="mt-1 text-sm text-emerald-800">
                      Your consultation request has been registered under ticket{" "}
                      <span className="inline-block rounded bg-white px-2 py-0.5 font-mono text-xs font-bold text-emerald-900 border border-emerald-300">
                        {successInfo.ticketCode}
                      </span>
                      . Our project team will contact you shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSuccessInfo(null)}
                      className="mt-3 text-xs font-bold uppercase tracking-wider text-emerald-700 underline hover:text-emerald-900"
                    >
                      Submit another inquiry
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullname"
                    className="block text-xs font-bold tracking-wider uppercase text-zinc-700"
                  >
                    Full Name <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="contact-fullname"
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jonathan Mercer"
                    className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-200 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold tracking-wider uppercase text-zinc-700"
                  >
                    Email Address <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-200 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-bold tracking-wider uppercase text-zinc-700"
                  >
                    Phone Number <span className="text-amber-600">*</span>
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    minLength={6}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 20 7946 0000"
                    className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-200 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-bold tracking-wider uppercase text-zinc-700"
                  >
                    Service Required <span className="text-amber-600">*</span>
                  </label>
                  <select
                    id="contact-service"
                    required
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 transition-all duration-200 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.title}>
                        {service.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-bold tracking-wider uppercase text-zinc-700"
                >
                  Project Scope &amp; Location <span className="text-amber-600">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={10}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Briefly describe your site location, property type (domestic or commercial), desired scope, and target timeline..."
                  className="mt-2 w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-all duration-200 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-600/20"
                />
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500">
                  Protected inquiry submission · Stored securely for project review.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-amber-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-amber-500 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Project Inquiry</span>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-amber-700">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
