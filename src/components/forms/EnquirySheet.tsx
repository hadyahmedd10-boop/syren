"use client";

/**
 * Lazy wrapper around the enquiry sheet.
 *
 * The heavy sheet UI (EnquirySheetInner) is loaded on demand — the first time a
 * trigger is hovered, touched or focused, or the sheet is opened — so it never
 * weighs down the initial page load.
 */

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { forwardRef, useCallback, useImperativeHandle, useState } from "react";
import type { PackageTier } from "@/data/festivalPackages";

const Inner = dynamic(() => import("./EnquirySheetInner"), { ssr: false });

export type EnquirySheetOptions = {
  defaultPackage?: PackageTier;
  withTransfer?: boolean;
  /** Pre-select the show date (e.g. from an event's "19 or 26 March?" selector). */
  showDate?: string;
};

export type EnquirySheetHandle = {
  open: (options?: EnquirySheetOptions) => void;
  close: () => void;
};

export type EnquirySheetProps = {
  experienceTitle: string;
  experienceSlug: string;
  /** Page path, used for analytics attribution. */
  page?: string;
  /** Stored as `source_tag` on the enquiry. */
  sourceTag?: string;
  /** Show-date options when the event has more than one (guest chooses). */
  showDates?: string[];
  defaultPackage?: PackageTier;
  onSubmitted?: () => void;
};

/** Warm the sheet chunk without opening it (hover / focus / touch). */
export function preloadEnquirySheet(): void {
  void import("./EnquirySheetInner").catch(() => {});
}

const EnquirySheet = forwardRef<EnquirySheetHandle, EnquirySheetProps>(function EnquirySheet(
  props,
  ref
) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<EnquirySheetOptions>({});

  useImperativeHandle(
    ref,
    () => ({
      open: (opts?: EnquirySheetOptions) => {
        setOptions(opts ?? {});
        setMounted(true);
        setOpen(true);
      },
      close: () => setOpen(false),
    }),
    []
  );

  const handleClose = useCallback(() => setOpen(false), []);

  if (!mounted || typeof document === "undefined") return null;

  // Render into <body> so the sheet is never trapped by a transformed ancestor
  // (package cards lift on hover with a CSS transform, which would otherwise
  // turn `position: fixed` into a card-relative box and clip the sheet).
  return createPortal(
    <Inner {...props} open={open} options={options} onClose={handleClose} />,
    document.body
  );
});

export default EnquirySheet;
