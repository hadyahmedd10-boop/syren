"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { waLink } from "@/config/whatsapp";
import { trackSiteEvent } from "@/lib/site-events";
import {
  EXTRA_NIGHTS_CHOICES,
  HOTEL_CHOICES,
  HOTEL_HELPER_TEXT,
  PACKAGE_CHOICES,
  TICKET_CHOICES,
  buildWhatsAppMessage,
  type PackageChoice,
} from "@/lib/enquiry";

type Props = {
  /** Page the form sits on, used for analytics attribution. */
  page: string;
  triggerLabel: string;
  triggerClassName?: string;
  eventTitle?: string;
  /** Show-date options when the event has more than one (guest chooses). */
  showDates?: string[];
  defaultPackage?: PackageChoice;
  /** Affects the panel heading only. */
  mode?: "customise" | "tickets" | "package";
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

const HEADING: Record<NonNullable<Props["mode"]>, string> = {
  customise: "Customise my trip",
  tickets: "Ask about tickets",
  package: "Ask about this package",
};

/**
 * Small preferences form used by "Customise my trip", "Ask about tickets" and
 * the package WhatsApp buttons. Builds one wa.me message with `waLink` and
 * opens WhatsApp. Nothing is stored or sent to our servers here.
 */
export default function WhatsAppPreferences({
  page,
  triggerLabel,
  triggerClassName = "syren-btn-secondary",
  eventTitle,
  showDates,
  defaultPackage,
  mode = "package",
}: Props) {
  const [open, setOpen] = useState(false);
  const [pkgChoice, setPkgChoice] = useState<PackageChoice | "">(defaultPackage ?? "");
  const [showDate, setShowDate] = useState(showDates && showDates.length === 1 ? showDates[0] : "");
  const [travellers, setTravellers] = useState(2);
  const [hotel, setHotel] = useState("");
  const [tickets, setTickets] = useState(mode === "tickets" ? "yes please" : "");
  const [extraNights, setExtraNights] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const packageLabel = pkgChoice
    ? PACKAGE_CHOICES.find((c) => c.value === pkgChoice)?.label ?? ""
    : "";

  const href = waLink(
    buildWhatsAppMessage({
      packageLabel,
      event: eventTitle,
      showDate,
      travellers,
      hotel,
      tickets,
      extraNights,
      name,
    })
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={triggerClassName}>
        {triggerLabel}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={HEADING[mode]}
            className="on-dark max-h-[90vh] w-full max-w-lg overflow-auto rounded-2xl border border-accent-gold/30 bg-[#0b0b0b] p-5 text-left"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl text-text-primary">{HEADING[mode]}</h3>
                {eventTitle && (
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-accent-gold-ink">
                    {eventTitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-lg p-2 hover:bg-white/5"
              >
                <X size={18} className="text-white/80" />
              </button>
            </div>

            <div className="space-y-5">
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
                <p className="mt-2 text-xs text-white/60">{HOTEL_HELPER_TEXT}</p>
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
                <label htmlFor="wa-prefs-name" className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-white/60">
                  Name (optional)
                </label>
                <input
                  id="wa-prefs-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-lg border border-accent-gold/30 bg-black/40 px-3 text-white outline-none focus:border-accent-gold/60"
                />
              </div>
            </div>

            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSiteEvent("whatsapp_click", page)}
              className="syren-btn mt-6 flex w-full justify-center"
            >
              Send on WhatsApp
            </a>
          </div>
        </div>
      )}
    </>
  );
}
