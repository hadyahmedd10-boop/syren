"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Minus, Plus } from "lucide-react";
import PhoneField, { detectDefaultCountry } from "@/components/forms/PhoneField";
import { track } from "@/lib/analytics";
import { trackSiteEvent } from "@/lib/site-events";
import { waLink } from "@/lib/whatsapp";
import {
  EXTRA_NIGHTS_CHOICES,
  HOTEL_CHOICES,
  PACKAGE_CHOICES,
  TICKET_CHOICES,
  buildWhatsAppMessage,
  type PackageChoice,
} from "@/lib/enquiry";

export type EnquiryFormProps = {
  experienceTitle: string;
  experienceSlug: string;
  /** Page the form sits on, used for analytics attribution. */
  page?: string;
  variant?: "booking" | "waitlist";
  /** Stored as `source_tag` so we can tell the forms apart. */
  source?: string;
  /** Show-date options when the event has more than one (guest chooses). */
  showDates?: string[];
  defaultPackage?: PackageChoice;
  submitLabel?: string;
  onSubmitted?: () => void;
};

function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
        active
          ? "border-accent-gold bg-accent-gold/15 text-accent-gold-ink"
          : "border-white/20 text-white/80 hover:border-accent-gold/50"
      }`}
    >
      {children}
    </button>
  );
}

export default function EnquiryForm({
  experienceTitle,
  experienceSlug,
  page,
  variant = "booking",
  source = "enquiry_form",
  showDates,
  defaultPackage,
  submitLabel,
  onSubmitted,
}: EnquiryFormProps) {
  const [phone, setPhone] = useState("");
  const [phoneValid, setPhoneValid] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [updatesOptIn, setUpdatesOptIn] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [defaultCountry, setDefaultCountry] = useState(detectDefaultCountry());
  const [pkgChoice, setPkgChoice] = useState<PackageChoice | "">(defaultPackage ?? "");
  const [showDate, setShowDate] = useState(showDates && showDates.length === 1 ? showDates[0] : "");
  const [travellers, setTravellers] = useState(2);
  const [hotel, setHotel] = useState("");
  const [tickets, setTickets] = useState("");
  const [extraNights, setExtraNights] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Default the country from the visitor's IP-derived country, falling back to
  // the browser language (already applied when detectDefaultCountry ran).
  useEffect(() => {
    let cancelled = false;
    fetch("/api/geo")
      .then((r) => r.json())
      .then((d: { country?: string | null }) => {
        if (!cancelled && d.country) setDefaultCountry(d.country);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const packageLabel = useMemo(() => {
    if (!pkgChoice) return "";
    return PACKAGE_CHOICES.find((c) => c.value === pkgChoice)?.label ?? "";
  }, [pkgChoice]);

  const successMessage = useMemo(
    () =>
      buildWhatsAppMessage({
        packageLabel,
        event: experienceTitle,
        showDate,
        travellers,
        hotel,
        tickets,
        extraNights,
        notes,
        name,
      }),
    [packageLabel, experienceTitle, showDate, travellers, hotel, tickets, extraNights, notes, name]
  );

  const handleSubmit = async () => {
    if (honeypot.trim() !== "") {
      // Bot: pretend success without hitting the API.
      setSubmitted(true);
      return;
    }
    if (phone.trim().length === 0) {
      setError("Please enter your phone or WhatsApp number.");
      return;
    }
    if (!phoneValid) {
      setError("Please check your number, for example +44 7911 123456");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please tell us your name.");
      return;
    }
    if (email.trim() !== "" && !isEmail(email.trim())) {
      setError("Please check your email address, or leave it blank.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/notify/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceTitle,
          experienceSlug,
          travelers: travellers,
          contact: email.trim() || phone,
          phone_e164: phone,
          name: name.trim(),
          email: email.trim() || undefined,
          preferences: {
            package: packageLabel || undefined,
            show_date: showDate || undefined,
            travellers,
            hotel_level: hotel || undefined,
            tickets: tickets || undefined,
            extra_nights: extraNights || undefined,
            notes: notes.trim() || undefined,
          },
          source_tag: source,
          marketing_opt_in: updatesOptIn,
          honeypot,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed to send");
      setSubmitted(true);
      if (variant === "waitlist") {
        trackSiteEvent("waitlist_submit");
      } else {
        track("generate_lead", { experience_slug: experienceSlug, currency: "USD" });
        trackSiteEvent("booking_form_submit");
      }
      onSubmitted?.();
    } catch {
      setError("Something went wrong. Please try again or message us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-accent-gold/40">
          <span className="text-2xl text-accent-gold-ink" aria-hidden>
            ✓
          </span>
        </div>
        <h4 className="mb-2 font-serif text-xl text-accent-gold-ink">
          Thanks. We&apos;ll message you on WhatsApp shortly
        </h4>
        <p className="text-white/80">Your concierge will confirm availability and inclusions.</p>
        <a
          href={waLink(successMessage)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackSiteEvent("whatsapp_click", page)}
          className="syren-btn mt-6 inline-flex"
        >
          Open WhatsApp now
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Honeypot — hidden from humans, tempting to bots. */}
      <div className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="enquiry-company">Company</label>
        <input
          id="enquiry-company"
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="phone" className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60">
          Phone / WhatsApp number <span className="text-accent-gold-ink">*</span>
        </label>
        <PhoneField
          id="phone"
          defaultCountry={defaultCountry}
          onValueChange={setPhone}
          onValidityChange={setPhoneValid}
          invalid={!!error && !phoneValid}
          describedBy="enquiry-error"
        />
        <p className="mt-1 text-[11px] text-white/50">
          We&apos;ll only use this to reply to your request.
        </p>
      </div>

      <div>
        <label htmlFor="name" className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60">
          Name <span className="text-accent-gold-ink">*</span>
        </label>
        <input
          id="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-11 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-white outline-none focus:border-accent-gold/60"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60">
          Email (optional)
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-white outline-none focus:border-accent-gold/60"
        />
      </div>

      {/* Collapsed optional preferences */}
      <div className="rounded-xl border border-accent-gold/20 bg-black/20">
        <button
          type="button"
          onClick={() => setShowPrefs((s) => !s)}
          aria-expanded={showPrefs}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-white/90"
        >
          Add preferences (optional)
          <ChevronDown
            size={16}
            className={`text-accent-gold-ink transition-transform ${showPrefs ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>

        {showPrefs && (
          <div className="space-y-5 border-t border-accent-gold/15 px-4 py-4">
            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">Package</p>
              <div className="flex flex-wrap gap-2">
                {PACKAGE_CHOICES.map((c) => (
                  <Chip
                    key={c.value}
                    active={pkgChoice === c.value}
                    onClick={() => setPkgChoice((cur) => (cur === c.value ? "" : c.value))}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>

            {showDates && showDates.length > 1 && (
              <div>
                <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">Show date</p>
                <div className="flex flex-wrap gap-2">
                  {showDates.map((d) => (
                    <Chip
                      key={d}
                      active={showDate === d}
                      onClick={() => setShowDate((cur) => (cur === d ? "" : d))}
                    >
                      {d}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">Travellers</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                  aria-label="Fewer travellers"
                  className="rounded-lg border border-accent-gold/30 p-2 text-white hover:border-accent-gold/60"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-serif text-xl text-text-primary">{travellers}</span>
                <button
                  type="button"
                  onClick={() => setTravellers((t) => Math.min(20, t + 1))}
                  aria-label="More travellers"
                  className="rounded-lg border border-accent-gold/30 p-2 text-white hover:border-accent-gold/60"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">Hotel level</p>
              <div className="flex flex-wrap gap-2">
                {HOTEL_CHOICES.map((c) => (
                  <Chip
                    key={c.value}
                    active={hotel === c.value}
                    onClick={() => setHotel((cur) => (cur === c.value ? "" : c.value))}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">Festival tickets</p>
              <div className="flex flex-wrap gap-2">
                {TICKET_CHOICES.map((c) => (
                  <Chip
                    key={c.value}
                    active={tickets === c.value}
                    onClick={() => setTickets((cur) => (cur === c.value ? "" : c.value))}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">Extra nights</p>
              <div className="flex flex-wrap gap-2">
                {EXTRA_NIGHTS_CHOICES.map((c) => (
                  <Chip
                    key={c.value}
                    active={extraNights === c.value}
                    onClick={() => setExtraNights((cur) => (cur === c.value ? "" : c.value))}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="notes" className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60">
                Notes
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 py-2 text-white outline-none focus:border-accent-gold/60"
              />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="flex cursor-pointer items-start gap-3 text-[11px] text-white/70">
          <input
            type="checkbox"
            checked={updatesOptIn}
            onChange={(e) => setUpdatesOptIn(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#C9A84C]"
          />
          <span>Send me updates about future events and offers (optional)</span>
        </label>
        <p className="text-[11px] text-white/60">
          We&apos;ll only use your details to reply to your request. See our{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-accent-gold-ink">
            privacy policy
          </Link>
          .
        </p>
      </div>

      {error && (
        <p id="enquiry-error" className="text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={submitting}
        onClick={handleSubmit}
        className="syren-btn w-full justify-center"
      >
        {submitting ? "Sending..." : submitLabel ?? "Send my request"}
      </button>
      <p className="text-center text-[11px] text-white/60">
        No payment now. We reply on WhatsApp with availability and confirmed inclusions.
      </p>
    </div>
  );
}
