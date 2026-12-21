"use client";

/**
 * A small "which show night?" selector for events that run more than one date
 * (e.g. Anyma's 19 or 26 March 2027). Each button opens the shared enquiry
 * sheet with that show date already chosen — it never opens WhatsApp.
 */

import { useRef } from "react";
import EnquirySheet, {
  preloadEnquirySheet,
  type EnquirySheetHandle,
} from "@/components/forms/EnquirySheet";
import { track } from "@/lib/analytics";

type DateOption = { value: string; label: string };

type Props = {
  eventTitle: string;
  eventSlug: string;
  page: string;
  heading?: string;
  body?: string;
  dates: DateOption[];
};

export default function ShowDateSelector({
  eventTitle,
  eventSlug,
  page,
  heading = "Which show night?",
  body,
  dates,
}: Props) {
  const ref = useRef<EnquirySheetHandle>(null);

  return (
    <div className="rounded-2xl border border-accent-gold/30 bg-surface/40 p-5">
      <p className="font-serif text-xl text-text-primary">{heading}</p>
      {body && <p className="mt-2 text-sm leading-relaxed text-text-secondary">{body}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {dates.map((date) => (
          <button
            key={date.value}
            type="button"
            className="syren-btn-secondary"
            onMouseEnter={preloadEnquirySheet}
            onFocus={preloadEnquirySheet}
            onTouchStart={preloadEnquirySheet}
            onClick={() => {
              track("show_date_select", { event: eventSlug, date: date.value });
              ref.current?.open({ showDate: date.label });
            }}
          >
            {date.label}
          </button>
        ))}
      </div>
      <EnquirySheet
        ref={ref}
        experienceTitle={eventTitle}
        experienceSlug={eventSlug}
        page={page}
        sourceTag="show_date"
      />
    </div>
  );
}
