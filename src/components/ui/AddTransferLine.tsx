"use client";

import { ArrowRight } from "lucide-react";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";

type Props = {
  title: string;
  slug: string;
  className?: string;
};

/**
 * Optional "Add private transfer" line for experience and excursion pages. Opens
 * the enquiry sheet with the airport-transfer add-on already noted.
 */
export default function AddTransferLine({ title, slug, className = "" }: Props) {
  return (
    <div
      className={`flex flex-col gap-4 rounded-2xl border border-accent-gold/20 bg-surface/30 p-5 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="text-left">
        <p className="font-serif text-lg text-text-primary">Add a private transfer</p>
        <p className="mt-1 text-sm text-text-secondary">
          Airport pickups and door-to-door private transfers, quoted before you confirm.
        </p>
      </div>
      <EnquiryTrigger
        className="syren-btn shrink-0"
        experienceTitle={title}
        experienceSlug={slug}
        sourceTag="add_transfer"
        openOptions={{ withTransfer: true }}
      >
        Add private transfer
        <ArrowRight size={16} className="ml-1" aria-hidden />
      </EnquiryTrigger>
    </div>
  );
}
