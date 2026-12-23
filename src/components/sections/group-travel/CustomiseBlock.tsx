"use client";

import { useState } from "react";
import { CUSTOMISE_CTA, CUSTOMISE_NOTE } from "@/data/packageTemplates";
import { buildWhatsAppUrl } from "@/config/whatsapp";
import { trackSiteEvent } from "@/lib/site-events";
import { track } from "@/lib/analytics";

type Props = {
  /** Page path used for analytics attribution. */
  page: string;
  eventTitle?: string;
  /** Human-readable show dates, e.g. "19 & 26 March 2027". */
  dates?: string;
  heading?: string;
  body?: string;
  /** Optional anchor id (e.g. the first block is the hero's "Customise" target). */
  id?: string;
  className?: string;
};

type Occupancy = "solo" | "couple";
type Transfer = "group" | "private";

/** What a guest can ask us to customise. Carried into the WhatsApp message. */
const CUSTOMISATION_LIST =
  "dates, hotel, budget, extra nights, private experiences, optional excursions, occupancy, special requests";

const OCCUPANCY_CHOICES: { value: Occupancy; label: string }[] = [
  { value: "solo", label: "Solo traveller" },
  { value: "couple", label: "A couple" },
];

const TRANSFER_CHOICES: { value: Transfer; label: string; helper: string }[] = [
  { value: "group", label: "Group transfer", helper: "Arrive by 12:00" },
  { value: "private", label: "Private airport transfer", helper: "At an extra charge" },
];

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

/**
 * "Customise Your Experience" — the reusable Group Travel Experience block.
 *
 * Rendered after the hero, after the itinerary, after the rooms and in the final
 * CTA. It captures the guest's occupancy and transfer choice and opens WhatsApp
 * through `buildWhatsAppUrl` with a context-aware message. Nothing is stored or
 * sent to our servers; no price, date or availability is claimed here.
 */
export default function CustomiseBlock({
  page,
  eventTitle,
  dates,
  heading = "Customise Your Experience",
  body = CUSTOMISE_NOTE,
  id,
  className = "",
}: Props) {
  const [occupancy, setOccupancy] = useState<Occupancy | "">("");
  const [transfer, setTransfer] = useState<Transfer | "">("");

  const href = buildWhatsAppUrl({
    intent: "Group Travel Experience",
    event: eventTitle,
    dates,
    productLine: "group",
    occupancy: occupancy || undefined,
    transfer: transfer || undefined,
    customisation: CUSTOMISATION_LIST,
  });

  return (
    <section className={`border-t border-border bg-background ${className}`}>
      <div className="container-x mx-auto max-w-3xl py-12">
        <div className="rounded-2xl border border-accent-gold/50 bg-accent-gold/5 p-6 text-center">
          <h2 className="font-serif text-2xl text-text-primary">{heading}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">{body}</p>

          <div className="mt-6 space-y-4 text-left">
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
                      setOccupancy((cur) => (cur === choice.value ? "" : choice.value));
                      track("occupancy_selected", {
                        occupancy: choice.value,
                        product_line: "group",
                        source: page,
                      });
                    }}
                  >
                    {choice.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-text-secondary">
                Airport transfer
              </p>
              <div className="flex flex-wrap gap-2">
                {TRANSFER_CHOICES.map((choice) => (
                  <Chip
                    key={choice.value}
                    active={transfer === choice.value}
                    onClick={() => {
                      setTransfer((cur) => (cur === choice.value ? "" : choice.value));
                      track("transfer_choice_selected", {
                        transfer: choice.value,
                        product_line: "group",
                        source: page,
                      });
                    }}
                  >
                    {choice.label}
                    <span className="ml-2 text-xs text-text-secondary">{choice.helper}</span>
                  </Chip>
                ))}
              </div>
            </div>
          </div>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSiteEvent("whatsapp_click", page, "group")}
            className="syren-btn mt-6 inline-flex justify-center"
          >
            {CUSTOMISE_CTA}
          </a>
        </div>
      </div>
    </section>
  );
}
