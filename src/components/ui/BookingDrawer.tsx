"use client";

import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import { X } from "lucide-react";
import EnquiryForm from "@/components/forms/EnquiryForm";

type BookingDrawerProps = {
  experienceTitle: string;
  experienceSlug: string;
  showFloatingTrigger?: boolean;
  /**
   * How a successful submit is classified. "waitlist" is the festival
   * early-access form; "booking" is the standard enquiry form.
   */
  variant?: "booking" | "waitlist";
  /** Optional analytics hook fired once the request is accepted. */
  onSubmitted?: () => void;
  /** Page path, used for analytics attribution. */
  page?: string;
  /** Show-date options when the event has more than one (guest chooses). */
  showDates?: string[];
  defaultPackage?: "essentials" | "signature";
  /** Stored as `source_tag` on the enquiry. */
  sourceTag?: string;
};

export type BookingDrawerHandle = {
  open: (options?: { withTransfer?: boolean }) => void;
  close: () => void;
};

const BookingDrawer = forwardRef<BookingDrawerHandle, BookingDrawerProps>(function BookingDrawer(
  {
    experienceTitle,
    experienceSlug,
    showFloatingTrigger = false,
    variant = "booking",
    onSubmitted,
    page,
    showDates,
    defaultPackage,
    sourceTag,
  },
  ref
) {
  const [open, setOpen] = useState(false);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false),
  }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {showFloatingTrigger && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 rounded-full bg-accent-gold px-5 py-3 font-sans text-[11px] uppercase tracking-[0.2em] text-black shadow-lg transition-shadow hover:shadow-xl"
          aria-label="Reserve Now"
        >
          Reserve Now
        </button>
      )}

      <div
        ref={backdropRef}
        onClick={(e) => {
          if (e.target === backdropRef.current) setOpen(false);
        }}
        className={`fixed inset-0 z-50 bg-black/60 transition-opacity ${open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
      />

      <div
        className={`on-dark fixed inset-y-0 right-0 z-50 w-full overflow-y-auto border-l-2 border-accent-gold bg-[#0b0b0b] backdrop-blur-md transition-transform duration-300 ease-out md:w-[440px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        /* While closed the drawer is translated off-screen, so its contents are
           not visible to anyone; the contrast auditor skips it in that state
           (it is measured in its open state instead). */
        data-contrast-ignore={open ? undefined : ""}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-drawer-title"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex items-center justify-between border-b border-accent-gold/20 p-4">
            <div>
              <h3 id="booking-drawer-title" className="font-serif text-2xl text-text-primary">
                Plan Your Experience
              </h3>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-accent-gold-ink">
                {experienceTitle}
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-lg p-2 transition-colors hover:bg-white/5"
            >
              <X size={18} className="text-white/80" />
            </button>
          </div>

          <div className="flex-1 p-4">
            <EnquiryForm
              experienceTitle={experienceTitle}
              experienceSlug={experienceSlug}
              page={page}
              variant={variant}
              source={sourceTag ?? (variant === "waitlist" ? "waitlist_drawer" : "booking_drawer")}
              showDates={showDates}
              defaultPackage={defaultPackage}
              onSubmitted={onSubmitted}
            />
          </div>
        </div>
      </div>
    </>
  );
});

export default BookingDrawer;
