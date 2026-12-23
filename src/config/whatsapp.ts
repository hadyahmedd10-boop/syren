/**
 * Single source of truth for WhatsApp.
 *
 * The number is defined once here (`WHATSAPP_NUMBER`). Every wa.me link on the
 * site is built through `waLink()` or `buildWhatsAppUrl()` — never retyped — so
 * `scripts/audit-seo.mjs` (which rejects unencoded wa.me URLs) stays meaningful
 * and the contact can be changed in one place.
 */

/** Business WhatsApp number in digits-only international form (no + or spaces). */
export const WHATSAPP_NUMBER = "201016015723";

/** Human-readable form for display next to contact details. */
export const WHATSAPP_DISPLAY = "+20 101 601 5723";

/** Default concierge opener used by the navbar, footer and floating button. */
export const WHATSAPP_MESSAGE =
  "Hello Syren Concierge — I'd love to design a private journey through Egypt. Could you share your finest recommendations and availability?";

/**
 * Build a plain wa.me link. Always encodes the message: an unencoded space in a
 * wa.me URL is invalid and is caught by scripts/audit-seo.mjs.
 */
export function waLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

/** Default concierge link (no guest context). */
export const WHATSAPP_LINK = waLink(WHATSAPP_MESSAGE);

export type WhatsAppProductLine = "private" | "group" | "custom";
export type WhatsAppOccupancy = "solo" | "couple";
export type WhatsAppTransfer = "private" | "group";

/**
 * Context carried into a prefilled WhatsApp message. Every field is optional and
 * only the fields supplied are included, so the same helper serves the enquiry
 * form, the Group Travel Experience customise block, the PathChooser and the transfer
 * request. Nothing here is invented — empty fields are simply omitted.
 */
export type WhatsAppContext = {
  /** What the guest is asking about, e.g. "Group Travel Experience". */
  intent?: string;
  /** Event name, e.g. "ANYMA — ÆDEN MILLENNIUM". */
  event?: string;
  /** Formatted dates, e.g. "21–23 May 2027". */
  dates?: string;
  /** private | group | custom */
  productLine?: WhatsAppProductLine;
  /** solo | couple */
  occupancy?: WhatsAppOccupancy;
  /** private airport transfer | group transfer */
  transfer?: WhatsAppTransfer;
  /** Package or tier name, e.g. "Signature". */
  packageName?: string;
  /** Hotel name or category, e.g. "4 star". */
  hotel?: string;
  /** Free-text customisation request. */
  customisation?: string;
  /** Guest name. */
  name?: string;
};

const PRODUCT_LINE_LABEL: Record<WhatsAppProductLine, string> = {
  private: "a private trip",
  group: "Group Travel Experience (small-group)",
  custom: "a fully custom trip",
};

const TRANSFER_LABEL: Record<WhatsAppTransfer, string> = {
  group: "Group transfer (arrival by 12:00)",
  private: "Private airport transfer (at an extra charge)",
};

/**
 * Build a context-aware, encoded wa.me link. The message is assembled from the
 * fields provided so the guest never has to retype what they already chose.
 */
export function buildWhatsAppUrl(context: WhatsAppContext = {}): string {
  const subject = context.intent?.trim();
  const eventPart = context.event?.trim();
  const datePart = context.dates?.trim();

  const lines: string[] = [];

  const opener = subject
    ? `Hi Syren — I'm interested in ${subject}`
    : "Hi Syren — I'm interested in a trip to Egypt";
  const context_ = [eventPart, datePart && `(${datePart})`].filter(Boolean).join(" ");
  lines.push(context_ ? `${opener} for ${context_}.` : `${opener}.`);

  if (context.productLine) lines.push(`Product: ${PRODUCT_LINE_LABEL[context.productLine]}.`);
  if (context.occupancy) lines.push(`Travelling: ${context.occupancy === "solo" ? "solo" : "a couple"}.`);
  if (context.transfer) lines.push(`Transfer: ${TRANSFER_LABEL[context.transfer]}.`);
  if (context.packageName?.trim()) lines.push(`Package: ${context.packageName.trim()}.`);
  if (context.hotel?.trim()) lines.push(`Hotel: ${context.hotel.trim()}.`);
  if (context.customisation?.trim())
    lines.push(`I'd like to customise: ${context.customisation.trim()}.`);
  if (context.name?.trim()) lines.push(`Name: ${context.name.trim()}.`);

  return waLink(lines.join("\n"));
}
