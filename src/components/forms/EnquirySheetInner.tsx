"use client";

/**
 * The enquiry sheet.
 *
 * One component powers every enquiry button on the site. On mobile it is a
 * bottom sheet that slides vertically only; on desktop it is a centred panel
 * that fades and scales. It never uses 100vw, never autofocuses on mobile and
 * keeps the primary button above the on-screen keyboard via visualViewport.
 *
 * Loaded on demand by EnquirySheet.tsx (dynamic import on first interaction).
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, Loader2, X } from "lucide-react";
import PhoneField, { detectDefaultCountry } from "@/components/forms/PhoneField";
import { track } from "@/lib/analytics";
import { trackSiteEvent } from "@/lib/site-events";
import { getSelectedTours } from "@/lib/tourSelection";
import { waLink } from "@/config/whatsapp";
import {
  EXTRA_NIGHTS_CHOICES,
  HOTEL_CHOICES,
  HOTEL_HELPER_TEXT,
  OCCUPANCY_CHOICES,
  PACKAGE_CHOICES,
  TICKET_CHOICES,
  TRANSFER_CHOICES,
  TRANSFER_HELPER_TEXT,
  buildWhatsAppMessage,
  occupancyLabel,
  transferLabel,
} from "@/lib/enquiry";
import {
  ADDON_LABELS,
  BUDGET_LEVELS,
  FULL_EXPERIENCE,
  PACKAGE_ADDONS,
  type PackageTier,
} from "@/data/festivalPackages";

export type EnquirySheetOptions = {
  defaultPackage?: PackageTier;
  withTransfer?: boolean;
  /** Pre-select the show date (from an event's date selector). */
  showDate?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  experienceTitle: string;
  experienceSlug: string;
  page?: string;
  sourceTag?: string;
  showDates?: string[];
  defaultPackage?: PackageTier;
  options?: EnquirySheetOptions;
  onSubmitted?: () => void;
};

const INTEREST_CHOICES = [
  "History and culture",
  "Nile cruise",
  "Red Sea and diving",
  "Food and markets",
  "Nightlife and music",
] as const;

const STORAGE_PREFIX = "syren.enquiry.";

type Status = "idle" | "sending" | "sent" | "error";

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
          : "border-white/20 text-white/80 hover:border-accent-gold/50"
      }`}
    >
      {children}
    </button>
  );
}

function packageLabelOf(tier: PackageTier | ""): string {
  if (!tier) return "";
  return PACKAGE_CHOICES.find((c) => c.value === tier)?.label ?? "";
}

export default function EnquirySheetInner({
  open,
  onClose,
  experienceTitle,
  experienceSlug,
  page,
  sourceTag,
  showDates,
  defaultPackage,
  options,
  onSubmitted,
}: Props) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const phoneWrapRef = useRef<HTMLDivElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const idempotencyRef = useRef<string>("");

  const [step, setStep] = useState(1);
  const [isMobile, setIsMobile] = useState(true);
  // Visible viewport rect (top + height) once the on-screen keyboard is open.
  const [vp, setVp] = useState<{ top: number; height: number } | null>(null);

  const [phone, setPhone] = useState("");
  const [phoneValid, setPhoneValid] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [pkg, setPkg] = useState<PackageTier | "">(defaultPackage ?? "");
  const [showDate, setShowDate] = useState(
    showDates && showDates.length === 1 ? showDates[0] : ""
  );
  const [travellers, setTravellers] = useState(2);

  const [hotel, setHotel] = useState("");
  const [tickets, setTickets] = useState("");
  const [extraNights, setExtraNights] = useState("");
  const [transfer, setTransfer] = useState("");
  const [occupancy, setOccupancy] = useState("");
  const [addOns, setAddOns] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const [destinations, setDestinations] = useState("");
  const [tripLength, setTripLength] = useState("");
  const [budget, setBudget] = useState("");
  const [interests, setInterests] = useState<string[]>([]);

  const [honeypot, setHoneypot] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [defaultCountry, setDefaultCountry] = useState(detectDefaultCountry());

  const isFull = pkg === "full";
  const showDateChoices = showDates && showDates.length > 1;

  // Apply a pre-selected show date when the sheet is opened (e.g. from an
  // event's date selector). Does not override a guest's choice made inside.
  const presetShowDate = options?.showDate;
  useEffect(() => {
    if (open && presetShowDate) setShowDate(presetShowDate);
  }, [open, presetShowDate]);

  // Pre-select the private transfer when a CTA asked for it.
  const presetTransfer = options?.withTransfer;
  useEffect(() => {
    if (open && presetTransfer) setTransfer("private");
  }, [open, presetTransfer]);

  /* ---- derived validation ---- */
  const nameError =
    touched.name && name.trim().length < 2 ? "Please tell us your name." : "";
  const phoneError =
    touched.phone && !phoneValid
      ? "Please check your number, for example +44 7911 123456"
      : "";
  const emailError =
    touched.email && email.trim() !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "Please check your email address, or leave it blank."
      : "";
  const pkgError = touched.pkg && !pkg ? "Please choose a package." : "";
  const dateError =
    touched.date && showDateChoices && !showDate ? "Please choose your show date." : "";

  const packageLabel = useMemo(() => packageLabelOf(pkg), [pkg]);
  const addOnLabels = useMemo(() => addOns.map((id) => ADDON_LABELS[id] ?? id), [addOns]);

  const composedNotes = useMemo(() => {
    const extra: string[] = [];
    if (isFull) {
      if (destinations.trim()) extra.push(`Destinations: ${destinations.trim()}`);
      if (tripLength.trim()) extra.push(`Trip length: ${tripLength.trim()}`);
      if (budget) extra.push(`Budget level: ${budget}`);
      if (interests.length) extra.push(`Interests: ${interests.join(", ")}`);
    }
    const base = notes.trim();
    return [...extra, base].filter(Boolean).join(". ");
  }, [isFull, destinations, tripLength, budget, interests, notes]);

  const whatsappMessage = useMemo(
    () =>
      buildWhatsAppMessage({
        packageLabel,
        event: experienceTitle,
        showDate,
        travellers,
        hotel,
        tickets,
        extraNights,
        transfer: transfer ? transferLabel(transfer) : undefined,
        occupancy: occupancy ? occupancyLabel(occupancy) : undefined,
        addOns: addOnLabels,
        notes: composedNotes,
        name,
      }),
    [
      packageLabel,
      experienceTitle,
      showDate,
      travellers,
      hotel,
      tickets,
      extraNights,
      transfer,
      occupancy,
      addOnLabels,
      composedNotes,
      name,
    ]
  );

  /* ---- environment ---- */
  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  /* ---- each step starts at the top of the scroll area ---- */
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [step]);

  /* ---- default country from IP (privacy-safe, country only) ---- */
  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  /* ---- body scroll lock, restoring the scroll position ---- */
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const prev = body.style.cssText;
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    return () => {
      body.style.cssText = prev;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  /* ---- pin the sheet to the visible area (above the on-screen keyboard) ---- */
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const vv = window.visualViewport;
    if (!vv) return;
    // visualViewport is the region actually visible once the keyboard opens.
    // Tracking it keeps the header and the sticky footer on screen instead of
    // letting the sheet slide under the keyboard.
    const sync = () =>
      setVp({ top: Math.round(vv.offsetTop), height: Math.round(vv.height) });
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, [open]);

  /* ---- open: restore focus target, session data, idempotency key, counter ---- */
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current =
      (document.activeElement as HTMLElement | null) ?? null;
    if (!idempotencyRef.current) {
      idempotencyRef.current = `enq-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    // Restore any half-finished enquiry for this package.
    try {
      const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${experienceSlug}`);
      if (raw) {
        const d = JSON.parse(raw) as Record<string, unknown>;
        if (typeof d.name === "string") setName(d.name);
        if (typeof d.phone === "string") setPhone(d.phone);
        if (typeof d.email === "string") setEmail(d.email);
        if (typeof d.pkg === "string") setPkg(d.pkg as PackageTier);
        if (typeof d.showDate === "string") setShowDate(d.showDate);
        if (typeof d.travellers === "number") setTravellers(d.travellers);
        if (typeof d.hotel === "string") setHotel(d.hotel);
        if (typeof d.tickets === "string") setTickets(d.tickets);
        if (typeof d.extraNights === "string") setExtraNights(d.extraNights);
        if (typeof d.transfer === "string") setTransfer(d.transfer);
        if (typeof d.occupancy === "string") setOccupancy(d.occupancy);
        if (Array.isArray(d.addOns)) setAddOns(d.addOns as string[]);
        if (typeof d.notes === "string") setNotes(d.notes);
        if (typeof d.destinations === "string") setDestinations(d.destinations);
        if (typeof d.tripLength === "string") setTripLength(d.tripLength);
        if (typeof d.budget === "string") setBudget(d.budget);
        if (Array.isArray(d.interests)) setInterests(d.interests as string[]);
      }
    } catch {
      /* ignore malformed storage */
    }
    // Merge tours the guest added from the experiences carousel (the "tick
    // tours in your enquiry" behaviour) so they appear as checked add-ons.
    const presetTours = getSelectedTours();
    if (presetTours.length > 0) {
      setAddOns((current) => Array.from(new Set([...current, ...presetTours])));
    }
    trackSiteEvent("form_open", page);
    // Focus the panel for keyboard users; on desktop, move into the first field.
    window.requestAnimationFrame(() => {
      panelRef.current?.focus();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* ---- persist draft on change ---- */
  useEffect(() => {
    if (!open) return;
    try {
      sessionStorage.setItem(
        `${STORAGE_PREFIX}${experienceSlug}`,
        JSON.stringify({
          name,
          phone,
          email,
          pkg,
          showDate,
          travellers,
          hotel,
          tickets,
          extraNights,
          transfer,
          occupancy,
          addOns,
          notes,
          destinations,
          tripLength,
          budget,
          interests,
        })
      );
    } catch {
      /* storage may be unavailable */
    }
  }, [
    open,
    experienceSlug,
    name,
    phone,
    email,
    pkg,
    showDate,
    travellers,
    hotel,
    tickets,
    extraNights,
    transfer,
    occupancy,
    addOns,
    notes,
    destinations,
    tripLength,
    budget,
    interests,
  ]);

  /* ---- restore focus on close ---- */
  const handleClose = useCallback(() => {
    onClose();
    const target = restoreFocusRef.current;
    if (target && typeof target.focus === "function") {
      window.setTimeout(() => target.focus(), 0);
    }
  }, [onClose]);

  /* ---- Esc to close + focus trap + Enter to continue ---- */
  useEffect(() => {
    if (!open) return;
    const selector =
      'a[href],button:not([disabled]),textarea,input:not([type="hidden"]),select,[tabindex]:not([tabindex="-1"])';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === "Tab") {
        const panel = panelRef.current;
        if (!panel) return;
        const nodes = Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter(
          (el) => el.offsetParent !== null || el === document.activeElement
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      if (e.key === "Enter" && step < 3) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
        e.preventDefault();
        goNext();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, handleClose, step]);

  /* ---- validation helpers ---- */
  const validateStep1 = () => {
    setTouched((t) => ({ ...t, name: true, phone: true }));
    return name.trim().length >= 2 && phoneValid;
  };
  const validateStep2 = () => {
    setTouched((t) => ({ ...t, pkg: true, date: true }));
    const dateOk = showDateChoices ? showDate !== "" : true;
    return pkg !== "" && dateOk;
  };

  const goNext = () => {
    if (step === 1) {
      if (!validateStep1()) return;
      setStep(2);
      trackSiteEvent("form_step_2", page);
    } else if (step === 2) {
      if (!validateStep2()) return;
      setStep(3);
      trackSiteEvent("form_step_3", page);
    }
  };
  const goBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const payload = () => ({
    experienceTitle,
    experienceSlug,
    travelers: travellers,
    contact: email.trim() || phone,
    phone_e164: phone || undefined,
    name: name.trim(),
    email: email.trim() || undefined,
    preferences: {
      package: packageLabel || undefined,
      show_date: showDate || undefined,
      travellers,
      hotel_level: hotel || undefined,
      tickets: tickets || undefined,
      extra_nights: extraNights || undefined,
      transfer: transferLabel(transfer) || undefined,
      occupancy: occupancyLabel(occupancy) || undefined,
      add_ons: addOnLabels.length ? addOnLabels : undefined,
      notes: composedNotes || undefined,
    },
    source_tag: sourceTag ?? "enquiry_sheet",
    idempotency_key: idempotencyRef.current,
    honeypot,
  });

  const finishSuccess = () => {
    setStatus("sent");
    trackSiteEvent("form_submit", page);
    track("generate_lead", { experience_slug: experienceSlug, currency: "USD" });
    onSubmitted?.();
  };

  const sendRequest = async () => {
    if (honeypot.trim() !== "") {
      finishSuccess();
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
        body: JSON.stringify(payload()),
        signal: controller.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed to send");
      finishSuccess();
    } catch {
      setStatus("error");
      setError("Couldn't send. Please try again, or open WhatsApp instead.");
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const continueOnWhatsApp = () => {
    // Open WhatsApp inside the click handler so the popup is not blocked…
    window.open(waLink(whatsappMessage), "_blank", "noopener,noreferrer");
    trackSiteEvent("whatsapp_handoff", page);
    // …and send the lead in parallel, best-effort.
    try {
      if (honeypot.trim() === "") {
        void fetch("/api/notify/booking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload()),
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      /* ignore */
    }
    finishSuccess();
  };

  const toggleIn = (list: string[], value: string, setter: (next: string[]) => void) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const resetAndClose = () => {
    try {
      sessionStorage.removeItem(`${STORAGE_PREFIX}${experienceSlug}`);
    } catch {
      /* ignore */
    }
    handleClose();
  };

  /* ---- render ---- */
  // On mobile the sheet is pinned to the visual viewport so the header and the
  // sticky footer stay inside the area the on-screen keyboard leaves visible.
  const mobilePanelStyle: React.CSSProperties = isMobile
    ? {
        position: "fixed",
        left: 0,
        right: 0,
        top: vp ? vp.top : 0,
        height: vp ? vp.height : "100dvh",
      }
    : {};

  return (
    <div
      className={`fixed inset-0 z-[120] ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      role="presentation"
      inert={!open}
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className={`absolute inset-0 bg-black/70 transition-opacity ${
          open ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden
      />

      {/* Panel */}
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={mobilePanelStyle}
        className={`on-dark flex flex-col overflow-hidden border-accent-gold bg-[#0b0b0b] shadow-2xl outline-none transition-[transform,opacity] duration-300 ease-out ${
          isMobile
            ? "w-full max-w-full rounded-t-2xl border-t-2"
            : "absolute left-1/2 top-1/2 max-h-[90dvh] w-full max-w-md -translate-x-1/2 rounded-2xl border-2"
        } ${
          open
            ? `opacity-100 ${isMobile ? "translate-y-0" : "-translate-y-1/2 scale-100"}`
            : `opacity-0 ${isMobile ? "translate-y-full" : "-translate-y-1/2 scale-95"}`
        } ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-accent-gold/20 p-4">
          <div className="min-w-0">
            <h3 id={titleId} className="font-serif text-xl text-text-primary sm:text-2xl">
              Plan your trip
            </h3>
            <p className="mt-1 truncate text-[11px] uppercase tracking-[0.2em] text-accent-gold-ink">
              {experienceTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="shrink-0 rounded-lg p-2 transition-colors hover:bg-white/5"
          >
            <X size={18} className="text-white/80" />
          </button>
        </div>

        {status === "sent" ? (
          <div className="flex-1 overflow-y-auto overscroll-contain p-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-accent-gold/40">
              <Check size={22} className="text-accent-gold-ink" aria-hidden />
            </div>
            <h4 className="mb-2 font-serif text-xl text-accent-gold-ink">
              Thanks — we&apos;ll be in touch
            </h4>
            <p className="text-white/80">
              Your concierge will confirm availability and inclusions on WhatsApp.
            </p>
            <dl className="mx-auto mt-5 max-w-sm space-y-1 rounded-xl border border-white/10 p-4 text-left text-sm text-white/80">
              {packageLabel && (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/50">Package</dt>
                  <dd>{packageLabel}</dd>
                </div>
              )}
              {showDate && (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/50">Show date</dt>
                  <dd>{showDate}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-white/50">Travellers</dt>
                <dd>{travellers}</dd>
              </div>
              {addOnLabels.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/50">Add-ons</dt>
                  <dd className="text-right">{addOnLabels.join(", ")}</dd>
                </div>
              )}
            </dl>
            <a
              href={waLink(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSiteEvent("whatsapp_handoff", page)}
              className="syren-btn mt-6 inline-flex w-full justify-center"
            >
              Open WhatsApp
            </a>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-3 text-xs text-white/60 underline underline-offset-2 hover:text-white/80"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            {/* Progress */}
            <div className="flex gap-1 px-4 pt-3" aria-hidden>
              {[1, 2, 3].map((n) => (
                <span
                  key={n}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    n <= step ? "bg-accent-gold" : "bg-white/15"
                  }`}
                />
              ))}
            </div>

            {/* Scrollable body */}
            <div
              ref={bodyRef}
              className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-4"
            >
              {/* Honeypot */}
              <div className="absolute -left-[9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden>
                <label htmlFor="enquiry-company-2">Company</label>
                <input
                  id="enquiry-company-2"
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {step === 1 && (
                <div className="space-y-5">
                  <div ref={phoneWrapRef} className="min-w-0">
                    <label
                      htmlFor="enquiry-phone"
                      className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60"
                    >
                      Phone / WhatsApp number <span className="text-accent-gold-ink">*</span>
                    </label>
                    <PhoneField
                      id="enquiry-phone"
                      defaultCountry={defaultCountry}
                      onValueChange={(v) => {
                        setPhone(v);
                        if (v && touched.phone) setTouched((t) => ({ ...t, phone: true }));
                      }}
                      onValidityChange={setPhoneValid}
                      invalid={!!phoneError}
                      describedBy="enquiry-phone-error"
                    />
                    <p className="mt-1 text-[11px] text-white/50">
                      We&apos;ll reply on WhatsApp to this number
                    </p>
                    {phoneError && (
                      <p id="enquiry-phone-error" className="mt-1 text-xs text-red-400" role="alert">
                        {phoneError}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-name"
                      className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60"
                    >
                      Name <span className="text-accent-gold-ink">*</span>
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={!!nameError}
                      aria-describedby={nameError ? "enquiry-name-error" : undefined}
                      className="h-12 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-base text-white outline-none focus:border-accent-gold/60"
                    />
                    {nameError && (
                      <p id="enquiry-name-error" className="mt-1 text-xs text-red-400" role="alert">
                        {nameError}
                      </p>
                    )}
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-email"
                      className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60"
                    >
                      Email (optional)
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={!!emailError}
                      aria-describedby={emailError ? "enquiry-email-error" : undefined}
                      className="h-12 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-base text-white outline-none focus:border-accent-gold/60"
                    />
                    {emailError && (
                      <p id="enquiry-email-error" className="mt-1 text-xs text-red-400" role="alert">
                        {emailError}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Package
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PACKAGE_CHOICES.map((c) => (
                        <Chip
                          key={c.value}
                          active={pkg === c.value}
                          onClick={() => {
                            setPkg((cur) => (cur === c.value ? "" : c.value));
                            setTouched((t) => ({ ...t, pkg: true }));
                          }}
                        >
                          {c.label}
                        </Chip>
                      ))}
                    </div>
                    {pkgError && (
                      <p className="mt-1 text-xs text-red-400" role="alert">
                        {pkgError}
                      </p>
                    )}
                  </div>

                  {showDateChoices && (
                    <div>
                      <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                        Show date
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {showDates!.map((d) => (
                          <Chip
                            key={d}
                            active={showDate === d}
                            onClick={() => {
                              setShowDate((cur) => (cur === d ? "" : d));
                              setTouched((t) => ({ ...t, date: true }));
                            }}
                          >
                            {d}
                          </Chip>
                        ))}
                      </div>
                      {dateError && (
                        <p className="mt-1 text-xs text-red-400" role="alert">
                          {dateError}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Travellers
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                        aria-label="Fewer travellers"
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-accent-gold/30 text-white hover:border-accent-gold/60"
                      >
                        −
                      </button>
                      <span className="w-12 text-center font-serif text-xl text-text-primary">
                        {travellers}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTravellers((t) => Math.min(20, t + 1))}
                        aria-label="More travellers"
                        className="min-h-[44px] min-w-[44px] rounded-lg border border-accent-gold/30 text-white hover:border-accent-gold/60"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Solo or couple
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {OCCUPANCY_CHOICES.map((c) => (
                        <Chip
                          key={c.value}
                          active={occupancy === c.value}
                          onClick={() => {
                            setOccupancy((cur) => (cur === c.value ? "" : c.value));
                            track("occupancy_selected", {
                              occupancy: c.value,
                              source: sourceTag ?? "enquiry_sheet",
                            });
                          }}
                        >
                          {c.label}
                        </Chip>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-white/60">
                      We do not match roommates — solo and couple occupancy only.
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Airport transfer
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {TRANSFER_CHOICES.map((c) => (
                        <Chip
                          key={c.value}
                          active={transfer === c.value}
                          onClick={() => {
                            setTransfer((cur) => (cur === c.value ? "" : c.value));
                            track("transfer_choice_selected", {
                              transfer: c.value,
                              source: sourceTag ?? "enquiry_sheet",
                            });
                          }}
                        >
                          {c.label}
                        </Chip>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-white/60">
                      {transfer
                        ? TRANSFER_CHOICES.find((c) => c.value === transfer)?.helper
                        : TRANSFER_HELPER_TEXT}
                    </p>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  {isFull && (
                    <>
                      <div className="min-w-0">
                        <label
                          htmlFor="enquiry-destinations"
                          className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60"
                        >
                          Where would you like to go?
                        </label>
                        <input
                          id="enquiry-destinations"
                          type="text"
                          value={destinations}
                          onChange={(e) => setDestinations(e.target.value)}
                          placeholder="Cairo and Giza, Luxor and Aswan, Red Sea…"
                          className="h-12 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-base text-white outline-none placeholder:text-white/40 focus:border-accent-gold/60"
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor="enquiry-triplength"
                          className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60"
                        >
                          How long are you thinking?
                        </label>
                        <input
                          id="enquiry-triplength"
                          type="text"
                          value={tripLength}
                          onChange={(e) => setTripLength(e.target.value)}
                          placeholder="e.g. 10 days"
                          className="h-12 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-base text-white outline-none placeholder:text-white/40 focus:border-accent-gold/60"
                        />
                      </div>
                      <div>
                        <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                          Budget level
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {BUDGET_LEVELS.map((b) => (
                            <Chip
                              key={b}
                              active={budget === b}
                              onClick={() => setBudget((cur) => (cur === b ? "" : b))}
                            >
                              {b}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                          Interests
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {INTEREST_CHOICES.map((i) => (
                            <Chip
                              key={i}
                              active={interests.includes(i)}
                              onClick={() => toggleIn(interests, i, setInterests)}
                            >
                              {i}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Hotel level
                    </p>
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
                    <p className="mt-2 text-xs text-white/60">{HOTEL_HELPER_TEXT}</p>
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Optional add-ons (quoted with your package)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PACKAGE_ADDONS.map((addon) => (
                        <Chip
                          key={addon.id}
                          active={addOns.includes(addon.id)}
                          onClick={() => toggleIn(addOns, addon.id, setAddOns)}
                        >
                          {addon.label}
                        </Chip>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Festival tickets
                    </p>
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
                    <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                      Extra nights
                    </p>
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

                  <div className="min-w-0">
                    <label
                      htmlFor="enquiry-notes"
                      className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60"
                    >
                      Notes
                    </label>
                    <textarea
                      id="enquiry-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 py-2 text-base text-white outline-none focus:border-accent-gold/60"
                    />
                  </div>

                  {error && (
                    <p className="text-sm text-red-400" role="alert">
                      {error}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Sticky footer */}
            <div className="border-t border-accent-gold/20 bg-[#0b0b0b] p-4">
              {step < 3 ? (
                <div className="flex items-center gap-3">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={goBack}
                      className="inline-flex min-h-[48px] items-center gap-1 rounded-lg border border-white/20 px-4 text-sm text-white/80 hover:border-accent-gold/50"
                    >
                      <ChevronLeft size={16} aria-hidden /> Back
                    </button>
                  )}
                  <button type="button" onClick={goNext} className="syren-btn flex-1 justify-center">
                    Next
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={goBack}
                      className="inline-flex min-h-[48px] items-center gap-1 rounded-lg border border-white/20 px-4 text-sm text-white/80 hover:border-accent-gold/50"
                    >
                      <ChevronLeft size={16} aria-hidden /> Back
                    </button>
                    <button
                      type="button"
                      disabled={status === "sending"}
                      onClick={sendRequest}
                      className="syren-btn flex-1 justify-center disabled:opacity-60"
                    >
                      {status === "sending" ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 size={16} className="animate-spin" aria-hidden /> Sending…
                        </span>
                      ) : (
                        "Send request"
                      )}
                    </button>
                  </div>

                  {status === "error" && (
                    <button
                      type="button"
                      onClick={continueOnWhatsApp}
                      className="syren-btn-secondary w-full justify-center"
                    >
                      Couldn&apos;t send. Open WhatsApp instead
                    </button>
                  )}

                  {status !== "error" && (
                    <button
                      type="button"
                      onClick={continueOnWhatsApp}
                      className="w-full text-center text-xs text-accent-gold-ink underline underline-offset-2 hover:text-accent-gold-ink/80"
                    >
                      Or continue on WhatsApp
                    </button>
                  )}

                  <p className="text-center text-[11px] leading-relaxed text-white/50">
                    No payment now. No spam. We only use your details to reply to your request.{" "}
                    <Link href="/privacy" className="underline underline-offset-2 hover:text-white/70">
                      Privacy
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
