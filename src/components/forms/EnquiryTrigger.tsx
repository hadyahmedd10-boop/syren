"use client";

/**
 * The one button used for every enquiry call to action.
 *
 * Warms the enquiry sheet chunk on hover / focus / touch (no layout shift) and
 * opens the sheet on click.
 */

import { useRef } from "react";
import EnquirySheet, {
  preloadEnquirySheet,
  type EnquirySheetHandle,
  type EnquirySheetOptions,
} from "./EnquirySheet";
import type { PackageTier } from "@/data/festivalPackages";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** For icon-only buttons. */
  ariaLabel?: string;
  experienceTitle: string;
  experienceSlug: string;
  page?: string;
  sourceTag?: string;
  showDates?: string[];
  defaultPackage?: PackageTier;
  /** Options passed when the sheet opens (e.g. a pre-checked transfer). */
  openOptions?: EnquirySheetOptions;
  onOpen?: () => void;
  onSubmitted?: () => void;
};

export default function EnquiryTrigger({
  children,
  className = "syren-btn",
  ariaLabel,
  openOptions,
  onOpen,
  ...sheetProps
}: Props) {
  const ref = useRef<EnquirySheetHandle>(null);

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={ariaLabel}
        onMouseEnter={preloadEnquirySheet}
        onFocus={preloadEnquirySheet}
        onTouchStart={preloadEnquirySheet}
        onClick={() => {
          onOpen?.();
          ref.current?.open(openOptions);
        }}
      >
        {children}
      </button>
      <EnquirySheet ref={ref} {...sheetProps} />
    </>
  );
}
