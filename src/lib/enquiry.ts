/**
 * Shared enquiry options and the WhatsApp message builder used by the enquiry
 * form and the quick preferences form. Kept free of React so it can run on the
 * server and the client. No facts, prices or hotel names are invented here.
 */

export const PACKAGE_CHOICES = [
  { value: "essentials", label: "Essentials" },
  { value: "signature", label: "Signature" },
  { value: "full", label: "Egypt, the full experience" },
] as const;

export const HOTEL_CHOICES = [
  { value: "3 star", label: "3 star" },
  { value: "4 star", label: "4 star" },
  { value: "5 star", label: "5 star" },
] as const;

/** Helper text under the hotel chips, so the guest knows we confirm on quote. */
export const HOTEL_HELPER_TEXT = "We confirm the available hotels and prices in your quote.";

export const TICKET_CHOICES = [
  { value: "yes please", label: "Yes please" },
  { value: "not sure", label: "Not sure" },
  { value: "I have tickets", label: "I have tickets" },
] as const;

export const EXTRA_NIGHTS_CHOICES = [
  { value: "none", label: "None" },
  { value: "1", label: "1" },
  { value: "2+", label: "2+" },
  { value: "please quote", label: "Please quote" },
] as const;

/**
 * Airport transfer choice. Syren does not sell flights; the group transfer
 * requires arrival by 12:00 and a private airport transfer is available at an
 * extra charge. The guest's choice is captured on the enquiry and carried into
 * the WhatsApp message.
 */
export const TRANSFER_CHOICES = [
  { value: "group", label: "Group transfer", helper: "Arrival by 12:00" },
  { value: "private", label: "Private airport transfer", helper: "At an extra charge" },
] as const;

export const TRANSFER_HELPER_TEXT =
  "We don't sell flights. Choose the transfer that suits your arrival, and we confirm the details in writing.";

export function transferLabel(value: string): string {
  return TRANSFER_CHOICES.find((c) => c.value === value)?.label ?? "";
}

/**
 * Occupancy choice for Group Travel Experience. Solo (one person, one room) or couple
 * only — Syren does not offer room-sharing with strangers. Captured on the
 * enquiry and carried into the WhatsApp message.
 */
export const OCCUPANCY_CHOICES = [
  { value: "solo", label: "Solo" },
  { value: "couple", label: "Couple" },
] as const;

export function occupancyLabel(value: string): string {
  return OCCUPANCY_CHOICES.find((c) => c.value === value)?.label ?? "";
}

export type PackageChoice = (typeof PACKAGE_CHOICES)[number]["value"];

export type WhatsAppPreferencesData = {
  /** Tier label, e.g. "Essentials". Empty when the guest has not chosen. */
  packageLabel?: string;
  /** Event title, e.g. "Anyma — ÆDEN MILLENNIUM". */
  event?: string;
  /** Pre-formatted show date, e.g. "Fri 19 Mar 2027". */
  showDate?: string;
  travellers?: number;
  hotel?: string;
  tickets?: string;
  extraNights?: string;
  /** Airport transfer choice: "Group transfer" or "Private airport transfer". */
  transfer?: string;
  /** Occupancy choice: "Solo" or "Couple". */
  occupancy?: string;
  /** Selected optional add-on labels. */
  addOns?: string[];
  notes?: string;
  name?: string;
};

/** Max length of the composed WhatsApp message (wa.me stays readable). */
export const WHATSAPP_MESSAGE_MAX = 600;

/**
 * The exact message template:
 *   Hi Syren! I'm interested in the {package} package for {event} ({showDate}).
 *   Travellers: {n}
 *   Hotel: {hotel}
 *   Tickets: {tickets}
 *   Extra nights: {extra}
 *   Notes: {notes}
 *   Name: {name}
 */
export function buildWhatsAppMessage(d: WhatsAppPreferencesData): string {
  const pkg = d.packageLabel ? `the ${d.packageLabel} package` : "the package";
  const eventPart = d.event ? ` for ${d.event}` : "";
  const datePart = d.showDate ? ` (${d.showDate})` : "";
  const lines = [
    `Hi Syren! I'm interested in ${pkg}${eventPart}${datePart}.`,
    `Travellers: ${d.travellers ?? 2}`,
    `Hotel: ${d.hotel?.trim() || "your choice"}`,
    `Tickets: ${d.tickets?.trim() || "not sure"}`,
  ];
  if (d.occupancy?.trim()) lines.push(`Travelling: ${d.occupancy.trim()}`);
  if (d.addOns && d.addOns.length > 0) lines.push(`Add-ons: ${d.addOns.join(", ")}`);
  lines.push(`Extra nights: ${d.extraNights?.trim() || "none"}`);
  if (d.transfer?.trim()) lines.push(`Transfer: ${d.transfer.trim()}`);
  lines.push(`Notes: ${d.notes?.trim() || "—"}`);
  if (d.name?.trim()) lines.push(`Name: ${d.name.trim()}`);
  let message = lines.join("\n");
  if (message.length > WHATSAPP_MESSAGE_MAX) {
    message = `${message.slice(0, WHATSAPP_MESSAGE_MAX - 1).trimEnd()}…`;
  }
  return message;
}
