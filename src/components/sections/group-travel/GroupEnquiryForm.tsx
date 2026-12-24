"use client";

/**
 * The Group Travel Experience enquiry form.
 *
 * A 3-step, progressive, mobile-first form built on the same enquiry pipeline
 * as the travel packages: it posts to the existing `/api/notify/booking` route
 * (same Zod schema, honeypot, idempotency and rate limit), and its WhatsApp
 * handoff is built with `buildWhatsAppUrl`. Shown inline inside the page's
 * "Customise Your Experience" section. Nothing is charged; no price, hotel name
 * or availability is invented here.
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronLeft, Loader2 } from "lucide-react";
import { track } from "@/lib/analytics";
import { trackSiteEvent } from "@/lib/site-events";
import { buildWhatsAppUrl, waLink } from "@/config/whatsapp";
import {
  EXTRA_NIGHTS_CHOICES,
  HOTEL_CHOICES,
  OCCUPANCY_CHOICES,
  TRANSFER_CHOICES,
  occupancyLabel,
  transferLabel,
} from "@/lib/enquiry";
import { ADDON_LABELS, BUDGET_LEVELS } from "@/data/festivalPackages";
import { getSelectedTours, subscribeTourSelection } from "@/lib/tourSelection";

type Props = {
  eventSlug: string;
  eventTitle: string;
  /** Human-readable show dates, e.g. "19 & 26 March 2027". */
  showNight?: string;
  /** Page path for analytics attribution. */
  page: string;
  id?: string;
};

type Status = "idle" | "sending" | "sent" | "error";

const INTEREST_CHOICES = [
  "History and culture",
  "Nile cruise",
  "Red Sea and diving",
  "Food and markets",
  "Nightlife and music",
] as const;

const FLEXIBILITY_CHOICES = [
  { value: "fixed", label: "My dates are fixed" },
  { value: "flexible", label: "I'm flexible" },
] as const;

const STEPS = ["Your trip", "Your preferences", "Your details"] as const;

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
      className={`min-h-[44px] rounded-full border px-4 py-2 text-sm transition-colors ${
        active
          ? "border-accent-gold bg-accent-gold/15 text-accent-gold-ink"
          : "border-border text-text-secondary hover:border-accent-gold/50 hover:text-text-primary"
      }`}
    >
      {children}
    </button>
  );
}

export default function GroupEnquiryForm({
  eventSlug,
  eventTitle,
  showNight,
  page,
  id = "customise",
}: Props) {
  const [step, setStep] = useState(1);
  const [occupancy, setOccupancy] = useState("");
  const [travellers, setTravellers] = useState(1);
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [flexibility, setFlexibility] = useState("");
  const [flightDetails, setFlightDetails] = useState("");
  const [transfer, setTransfer] = useState("");
  const [hotel, setHotel] = useState("");
  const [extraNights, setExtraNights] = useState("");
  const [budget, setBudget] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [specialRequests, setSpecialRequests] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [country, setCountry] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);
  const idempotencyRef = useRef(
    `grp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  // Tours added from the experiences carousel flow in as chips of interest.
  const selectedTours = useSyncExternalStore(
    subscribeTourSelection,
    getSelectedTours,
    () => []
  );

  const tourLabels = useMemo(
    () => selectedTours.map((slug) => ADDON_LABELS[slug] ?? slug),
    [selectedTours]
  );

  const markStarted = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    track("enquiry_start", { event_slug: eventSlug, product_line: "group", source: page });
  };

  const composedNotes = useMemo(() => {
    const parts: string[] = [];
    if (flightDetails.trim()) parts.push(`Flights: ${flightDetails.trim()}`);
    if (flexibility) parts.push(`Dates: ${flexibility}`);
    if (travellers) parts.push(`Travellers: ${travellers}`);
    if (country.trim()) parts.push(`Country: ${country.trim()}`);
    const base = specialRequests.trim();
    return [...parts, base].filter(Boolean).join(". ");
  }, [flightDetails, flexibility, travellers, country, specialRequests]);

  const whatsappHref = useMemo(
    () =>
      buildWhatsAppUrl({
        intent: "Group Travel Experience",
        event: eventTitle,
        dates: showNight,
        productLine: "group",
        occupancy: occupancy === "solo" || occupancy === "couple" ? occupancy : undefined,
        transfer: transfer === "group" || transfer === "private" ? transfer : undefined,
        hotel: hotel || undefined,
        customisation: [tourLabels.join(", "), specialRequests.trim()]
          .filter(Boolean)
          .join(" — ") || undefined,
        name: name.trim() || undefined,
      }),
    [eventTitle, showNight, occupancy, transfer, hotel, tourLabels, specialRequests, name]
  );

  useEffect(() => {
    setError(null);
  }, [step]);

  const goNext = () => {
    markStarted();
    if (step === 1) {
      if (!occupancy) {
        setError("Please choose whether you are travelling solo or as a couple.");
        return;
      }
      track("enquiry_step_complete", {
        event_slug: eventSlug,
        product_line: "group",
        step: 1,
      });
      setStep(2);
    } else if (step === 2) {
      track("enquiry_step_complete", {
        event_slug: eventSlug,
        product_line: "group",
        step: 2,
      });
      setStep(3);
    }
  };

  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const submit = async () => {
    markStarted();
    if (name.trim().length < 2) {
      setError("Please tell us your full name.");
      return;
    }
    if (!whatsapp.trim() && !email.trim()) {
      setError("Please add a WhatsApp number so your concierge can reply in writing.");
      return;
    }
    if (!consent) {
      setError("Please confirm you agree to be contacted about this enquiry.");
      return;
    }
    if (honeypot.trim() !== "") {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    setError(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/notify/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          experienceTitle: eventTitle,
          experienceSlug: eventSlug,
          startDate: arrivalDate || null,
          endDate: departureDate || null,
          travelers: travellers,
          contact: whatsapp.trim() || email.trim(),
          phone_e164: whatsapp.trim() || undefined,
          name: name.trim(),
          email: email.trim() || undefined,
          preferences: {
            package: "Group Travel Experience",
            show_date: showNight,
            travellers,
            hotel_level: hotel || undefined,
            extra_nights: extraNights || undefined,
            transfer: transfer ? transferLabel(transfer) : undefined,
            occupancy: occupancy ? occupancyLabel(occupancy) : undefined,
            add_ons: tourLabels.length ? tourLabels : undefined,
            budget: budget || undefined,
            interests: interests.length ? interests : undefined,
            notes: composedNotes || undefined,
          },
          source_tag: "group_enquiry",
          idempotency_key: idempotencyRef.current,
          honeypot,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed to send");
      setStatus("sent");
      track("enquiry_submit", { event_slug: eventSlug, product_line: "group", source: page });
      trackSiteEvent("form_submit", page, "group");
    } catch {
      setStatus("error");
      setError("Couldn't send. Please try again, or continue on WhatsApp.");
    } finally {
      window.clearTimeout(timeout);
    }
  };

  if (status === "sent") {
    return (
      <section id={id} className="section scroll-mt-24">
        <div className="container-x mx-auto max-w-3xl">
          <div className="rounded-2xl border border-accent-gold/50 bg-accent-gold/5 p-6 text-center">
            <h2 className="font-serif text-2xl text-text-primary">Thank you.</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
              Your concierge will reply in writing.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSiteEvent("whatsapp_handoff", page, "group")}
                className="syren-btn justify-center"
              >
                Continue on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={id} className="section scroll-mt-24">
      <div className="container-x mx-auto max-w-3xl">
        <div className="rounded-2xl border border-accent-gold/50 bg-accent-gold/5 p-6">
          <h2 className="font-serif text-2xl text-text-primary">Customise Your Experience</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
            Want to customise your experience? Speak directly with our travel team and let us create
            a trip that suits you.
          </p>

          {/* Step indicator */}
          <ol className="mt-6 flex flex-wrap gap-2 text-xs" aria-label="Enquiry progress">
            {STEPS.map((label, index) => {
              const n = index + 1;
              const active = n === step;
              const done = n < step;
              return (
                <li
                  key={label}
                  aria-current={active ? "step" : undefined}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1 ${
                    active
                      ? "border-accent-gold text-accent-gold-ink"
                      : done
                        ? "border-accent-gold/40 text-accent-gold-ink/80"
                        : "border-border text-text-secondary"
                  }`}
                >
                  <span className="font-semibold">{n}</span>
                  <span>{label}</span>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 space-y-6 text-left">
            {step === 1 && (
              <>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Event and show night
                  </p>
                  <p className="mt-1 text-sm text-text-primary">
                    {eventTitle}
                    {showNight ? ` · ${showNight}` : ""}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Travelling
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {OCCUPANCY_CHOICES.map((choice) => (
                      <Chip
                        key={choice.value}
                        active={occupancy === choice.value}
                        onClick={() => {
                          markStarted();
                          setOccupancy((cur) => (cur === choice.value ? "" : choice.value));
                        }}
                      >
                        {choice.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Number of travellers
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setTravellers((n) => Math.max(1, n - 1))}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-lg text-text-primary"
                      aria-label="Fewer travellers"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-lg text-text-primary" aria-live="polite">
                      {travellers}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravellers((n) => Math.min(20, n + 1))}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-lg text-text-primary"
                      aria-label="More travellers"
                    >
                      +
                    </button>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                      Preferred arrival
                    </span>
                    <input
                      type="date"
                      value={arrivalDate}
                      onChange={(e) => setArrivalDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                      Preferred departure
                    </span>
                    <input
                      type="date"
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                    />
                  </label>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Flexibility
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {FLEXIBILITY_CHOICES.map((choice) => (
                      <Chip
                        key={choice.value}
                        active={flexibility === choice.value}
                        onClick={() =>
                          setFlexibility((cur) => (cur === choice.value ? "" : choice.value))
                        }
                      >
                        {choice.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Flight details (optional)
                  </span>
                  <input
                    type="text"
                    value={flightDetails}
                    onChange={(e) => setFlightDetails(e.target.value)}
                    placeholder="Airline, flight number and times, if you have them"
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  />
                </label>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Airport transfer
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {TRANSFER_CHOICES.map((choice) => (
                      <Chip
                        key={choice.value}
                        active={transfer === choice.value}
                        onClick={() =>
                          setTransfer((cur) => (cur === choice.value ? "" : choice.value))
                        }
                      >
                        {choice.label}
                        <span className="ml-2 text-xs text-text-secondary">{choice.helper}</span>
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Hotel preference
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {HOTEL_CHOICES.map((choice) => (
                      <Chip
                        key={choice.value}
                        active={hotel === choice.value}
                        onClick={() => setHotel((cur) => (cur === choice.value ? "" : choice.value))}
                      >
                        {choice.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Extra nights
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {EXTRA_NIGHTS_CHOICES.map((choice) => (
                      <Chip
                        key={choice.value}
                        active={extraNights === choice.value}
                        onClick={() =>
                          setExtraNights((cur) => (cur === choice.value ? "" : choice.value))
                        }
                      >
                        {choice.label}
                      </Chip>
                    ))}
                  </div>
                </div>

                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Budget range (optional)
                  </span>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  >
                    <option value="">No preference</option>
                    {BUDGET_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </label>

                {tourLabels.length > 0 && (
                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                      Tours of interest
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {tourLabels.map((label) => (
                        <li
                          key={label}
                          className="rounded-full border border-accent-gold/50 bg-accent-gold/10 px-3 py-1.5 text-sm text-accent-gold-ink"
                        >
                          {label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Interests
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {INTEREST_CHOICES.map((choice) => (
                      <Chip
                        key={choice}
                        active={interests.includes(choice)}
                        onClick={() =>
                          setInterests((cur) =>
                            cur.includes(choice)
                              ? cur.filter((c) => c !== choice)
                              : [...cur, choice]
                          )
                        }
                      >
                        {choice}
                      </Chip>
                    ))}
                  </div>
                </div>

                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Special requests
                  </span>
                  <textarea
                    rows={3}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  />
                </label>
              </>
            )}

            {step === 3 && (
              <>
                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Full name
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    WhatsApp number
                  </span>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    autoComplete="tel"
                    placeholder="+44 7911 123456"
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                    Country
                  </span>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    autoComplete="country-name"
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary"
                  />
                </label>
                <label className="flex items-start gap-3 text-sm text-text-secondary">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 h-4 w-4"
                  />
                  <span>
                    I agree to be contacted about this enquiry. Nothing is charged until I approve
                    the written plan.
                  </span>
                </label>
                {/* Honeypot — hidden from humans, catches bots. */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                />
              </>
            )}
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            {step > 1 && (
              <button
                type="button"
                onClick={goBack}
                className="syren-btn-secondary justify-center"
              >
                <ChevronLeft size={16} aria-hidden /> Back
              </button>
            )}
            {step < 3 ? (
              <button type="button" onClick={goNext} className="syren-btn justify-center">
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={status === "sending"}
                className="syren-btn justify-center disabled:opacity-60"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" aria-hidden /> Sending…
                  </>
                ) : (
                  <>
                    <Check size={16} aria-hidden /> Customise my trip
                  </>
                )}
              </button>
            )}
          </div>

          <p className="mt-4 text-sm text-text-secondary">
            Prefer WhatsApp?{" "}
            <a
              href={waLink(
                `Hi Syren — I'd like to plan a Group Travel Experience for ${eventTitle}${
                  showNight ? ` (${showNight})` : ""
                }.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSiteEvent("whatsapp_click", page, "group")}
              className="text-accent-gold-ink underline underline-offset-2"
            >
              Message your concierge
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
