"use client";

import { waLink } from "@/lib/whatsapp";
import { trackWaitlistOpen, trackWaitlistSubmit, trackWhatsappClick } from "@/lib/track";
import EnquiryTrigger from "@/components/forms/EnquiryTrigger";
import type { PackageTier } from "@/data/festivalPackages";

type Props = {
  /** Page the CTA sits on, used for GA4 attribution. */
  page: string;
  heading: string;
  body: string;
  /** Enquiry title, usually the package or festival name. */
  bookingTitle: string;
  /** Enquiry slug — the package id, or the festival event slug. */
  bookingSlug: string;
  buttonLabel: string;
  whatsappMessage: string;
  packageId?: string;
  showDates?: string[];
  defaultPackage?: PackageTier;
};

/**
 * Prominent early-access / enquiry call to action. The primary button opens the
 * enquiry sheet; the secondary link offers WhatsApp so travellers can choose
 * their channel.
 */
export default function FestivalEnquiryCta({
  page,
  heading,
  body,
  bookingTitle,
  bookingSlug,
  buttonLabel,
  whatsappMessage,
  packageId,
  showDates,
  defaultPackage,
}: Props) {
  return (
    <section className="section border-t border-border bg-surface/30">
      <div className="container-x mx-auto max-w-3xl text-center">
        <h2 className="font-serif text-3xl md:text-4xl text-text-primary">{heading}</h2>
        <p className="mt-4 text-text-secondary leading-relaxed">{body}</p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <EnquiryTrigger
            className="syren-btn w-full sm:w-auto"
            experienceTitle={bookingTitle}
            experienceSlug={bookingSlug}
            page={page}
            sourceTag="festival_cta"
            showDates={showDates}
            defaultPackage={defaultPackage}
            onOpen={() => trackWaitlistOpen({ page, packageId })}
            onSubmitted={() => trackWaitlistSubmit({ page, packageId })}
          >
            {buttonLabel}
          </EnquiryTrigger>
          <a
            href={waLink(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsappClick({ page, packageId })}
            className="syren-btn-secondary w-full sm:w-auto"
          >
            Ask on WhatsApp
          </a>
        </div>

        <p className="mt-4 text-xs text-text-secondary">
          No payment now. We reply with availability and confirmed inclusions.
        </p>
      </div>
    </section>
  );
}
