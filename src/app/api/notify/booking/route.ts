import { NextResponse } from "next/server";
import { z } from "zod";
import { quoteRateLimit, getClientIp, safeLimit } from "@/lib/rateLimit";
import { sendTransactionalEmail, sendTransactionalEmailTo, getReplyToAddress } from "@/lib/email/brevo";
import { generateSyrenEmail } from "@/lib/email/syren-template";
import { escapeHtml } from "@/lib/email/html";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { WHATSAPP_NUMBER } from "@/config/whatsapp";

const bookingSchema = z.object({
  experienceTitle: z.string().min(2),
  experienceSlug: z.string().min(1),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  travelers: z.number().int().min(1).max(20).optional().default(1),
  contact: z.string().min(3),
  phone_e164: z.string().optional().nullable(),
  name: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  preferences: z.record(z.string(), z.any()).optional().nullable(),
  source_tag: z.string().optional().nullable(),
  idempotency_key: z.string().max(120).optional().nullable(),
  marketing_opt_in: z.boolean().optional().default(false),
  notes: z.string().optional().nullable(),
  totalPrice: z.number().optional().nullable(),
  currency: z.string().optional().default("USD"),
  addTransfer: z.boolean().optional().default(false),
  arrivalDate: z.string().optional().nullable(),
  flightNumber: z.string().optional().nullable(),
  honeypot: z.string().optional(),
});

const isEmail = (v: string) => /\S+@\S+\.\S+/.test(v);

/** Digits-only form of an E.164 number, for wa.me links. */
function waDigits(e164: string | null): string | null {
  if (!e164) return null;
  const digits = e164.replace(/[^\d]/g, "");
  return digits.length >= 6 ? digits : null;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const { blocked } = await safeLimit(quoteRateLimit, ip);
  if (blocked) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const data = bookingSchema.parse(body);

    // Honeypot: silently accept bots without downstream processing.
    if (data.honeypot && data.honeypot.trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // Idempotency: a retry after a timeout must not send a second email.
    const idempotencyKey = data.idempotency_key?.trim() || null;
    if (idempotencyKey && supabaseAdmin) {
      const { data: existing } = await supabaseAdmin
        .from("quote_requests")
        .select("id")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (existing) {
        return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
      }
    }

    // Canonical contact fields. The phone is the primary channel.
    const phoneE164 = data.phone_e164?.trim() || (isEmail(data.contact) ? null : data.contact);
    const emailRaw = data.email?.trim() || (isEmail(data.contact) ? data.contact : null);
    const displayName = data.name?.trim() || phoneE164 || data.contact;
    const prefs = (data.preferences ?? {}) as Record<string, unknown>;
    const packageLabel = typeof prefs.package === "string" ? prefs.package : "";
    const showDate = typeof prefs.show_date === "string" ? prefs.show_date : "";

    // Escape user-supplied strings before HTML interpolation.
    const expTitle = escapeHtml(data.experienceTitle);
    const expSlug = escapeHtml(data.experienceSlug);
    const startDate = data.startDate ? escapeHtml(data.startDate) : null;
    const endDate = data.endDate ? escapeHtml(data.endDate) : null;
    const arrivalDate = data.arrivalDate ? escapeHtml(data.arrivalDate) : null;
    const flightNumber = data.flightNumber ? escapeHtml(data.flightNumber) : null;
    const contact = escapeHtml(data.contact);
    const notes = data.notes ? escapeHtml(data.notes) : null;
    const currency = escapeHtml(data.currency);
    const safeName = escapeHtml(displayName);
    const safePhone = phoneE164 ? escapeHtml(phoneE164) : null;
    const safeEmail = emailRaw ? escapeHtml(emailRaw) : null;
    const safeSource = data.source_tag ? escapeHtml(data.source_tag) : null;
    // Single-line copies for subjects (strip CR/LF to avoid header injection).
    const eventForHeader = data.experienceTitle.replace(/[\r\n]+/g, " ").trim();
    const nameOrPhoneForHeader = (displayName || "").replace(/[\r\n]+/g, " ").trim();

    const digits = waDigits(phoneE164);
    const waHref = digits ? `https://wa.me/${digits}` : null;
    const telHref = digits ? `tel:+${digits}` : null;

    const subject =
      packageLabel || showDate
        ? `New enquiry: ${packageLabel || "package"} for ${eventForHeader}${
            showDate ? ` (${showDate})` : ""
          } - ${nameOrPhoneForHeader}`
        : `New enquiry: ${eventForHeader} - ${nameOrPhoneForHeader}`;

    // Phone first: it is the channel we actually reply on.
    const lines: string[] = [];
    if (safePhone) {
      const links = [
        waHref ? `<a href="${waHref}" style="color:#C9A84C;">WhatsApp</a>` : "",
        telHref ? `<a href="${telHref}" style="color:#C9A84C;">Call</a>` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(
        `<p style="font-size:16px;"><strong>Phone / WhatsApp:</strong> ${safePhone}${
          links ? ` — ${links}` : ""
        }</p>`
      );
    } else {
      lines.push(`<p><strong>Contact:</strong> ${contact}</p>`);
    }
    lines.push(`<p><strong>Name:</strong> ${safeName}</p>`);
    if (safeEmail) lines.push(`<p><strong>Email:</strong> ${safeEmail}</p>`);
    lines.push(`<p><strong>Package / event:</strong> ${expTitle}</p>`);
    if (packageLabel) lines.push(`<p><strong>Package tier:</strong> ${escapeHtml(packageLabel)}</p>`);
    if (showDate) lines.push(`<p><strong>Show date:</strong> ${escapeHtml(showDate)}</p>`);
    lines.push(`<p><strong>Travellers:</strong> ${data.travelers}</p>`);
    if (startDate) lines.push(`<p><strong>Start Date:</strong> ${startDate}</p>`);
    if (endDate) lines.push(`<p><strong>End Date:</strong> ${endDate}</p>`);
    const hotelLevel = typeof prefs.hotel_level === "string" ? prefs.hotel_level : "";
    const tickets = typeof prefs.tickets === "string" ? prefs.tickets : "";
    const extraNights = typeof prefs.extra_nights === "string" ? prefs.extra_nights : "";
    const transfer = typeof prefs.transfer === "string" ? prefs.transfer : "";
    const occupancy = typeof prefs.occupancy === "string" ? prefs.occupancy : "";
    const addOns = Array.isArray(prefs.add_ons)
      ? (prefs.add_ons as unknown[]).filter((v): v is string => typeof v === "string")
      : [];
    if (hotelLevel) lines.push(`<p><strong>Hotel:</strong> ${escapeHtml(hotelLevel)}</p>`);
    if (tickets) lines.push(`<p><strong>Tickets:</strong> ${escapeHtml(tickets)}</p>`);
    if (extraNights) lines.push(`<p><strong>Extra nights:</strong> ${escapeHtml(extraNights)}</p>`);
    if (occupancy) lines.push(`<p><strong>Occupancy:</strong> ${escapeHtml(occupancy)}</p>`);
    if (transfer) lines.push(`<p><strong>Transfer:</strong> ${escapeHtml(transfer)}</p>`);
    if (addOns.length > 0) {
      lines.push(
        `<p><strong>Add-ons:</strong> ${escapeHtml(addOns.join(", "))}</p>`
      );
    }
    if (data.addTransfer) {
      lines.push(`<p><strong>Private airport transfers:</strong> Yes</p>`);
      if (arrivalDate) lines.push(`<p><strong>Arrival date:</strong> ${arrivalDate}</p>`);
      if (flightNumber) lines.push(`<p><strong>Flight number:</strong> ${flightNumber}</p>`);
    }
    if (data.totalPrice !== undefined && data.totalPrice !== null) {
      lines.push(
        `<p><strong>Estimated Total:</strong> ${data.totalPrice.toLocaleString()} ${currency}</p>`
      );
    }
    if (safeSource) lines.push(`<p><strong>Source:</strong> ${safeSource}</p>`);
    if (notes) {
      lines.push(
        `<div style="margin-top:12px;"><p><strong>Notes:</strong></p><p style="white-space:pre-wrap;">${notes}</p></div>`
      );
    }

    const bodyHtml = `
      <h2 style="color:#C9A84C; margin:0 0 12px;">New Enquiry</h2>
      ${lines.join("")}
    `;
    const html = generateSyrenEmail({
      subject,
      preheader: "A new enquiry has arrived",
      bodyHtml,
    });

    const emailRes = await sendTransactionalEmail({
      subject,
      html,
      replyTo: emailRaw || process.env.EMAIL_FROM || "noreply@syrentravel.com",
    });

    if (!emailRes.success) {
      return NextResponse.json({ ok: false, error: emailRes.error || "Email failed" }, { status: 500 });
    }

    // Customer confirmation is sent only when the guest gave an email address.
    if (emailRaw) {
      const travelDates =
        startDate || endDate ? `${startDate || "—"} → ${endDate || "—"}` : "—";
      const estimatedTotal =
        data.totalPrice !== undefined && data.totalPrice !== null
          ? `${data.totalPrice.toLocaleString()} ${currency}`
          : "—";
      const whatsappNumber = process.env.WHATSAPP_NUMBER || WHATSAPP_NUMBER;
      const whatsappLink = `https://wa.me/${whatsappNumber}`;
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://syrentravel.com";

      const body = `
        <p>Dear ${safeName},</p>
        <p>Thank you for choosing Syren. We've received your enquiry and our concierge team will message you on WhatsApp shortly.</p>
        <h3 style="color:#C9A84C;">Your Enquiry Summary</h3>
        <ul style="margin:0; padding-left:18px;">
          <li><strong>Event:</strong> ${expTitle}</li>
          ${packageLabel ? `<li><strong>Package:</strong> ${escapeHtml(packageLabel)}</li>` : ""}
          ${showDate ? `<li><strong>Show date:</strong> ${escapeHtml(showDate)}</li>` : ""}
          <li><strong>Travel Dates:</strong> ${travelDates}</li>
          <li><strong>Travelers:</strong> ${data.travelers}</li>
          <li><strong>Estimated Total:</strong> ${estimatedTotal}</li>
        </ul>
        <p>No payment has been taken. Your journey begins when you're ready.</p>
        <p>For anything urgent, reach us on <a href="${whatsappLink}" style="color:#C9A84C; text-decoration:none;">WhatsApp</a>.</p>
      `;
      const customerHtml = generateSyrenEmail({
        subject: "Your Syren Enquiry — We'll Message You Shortly",
        preheader: "We received your enquiry",
        bodyHtml: body,
        ctaLabel: "Visit syrentravel.com",
        ctaUrl: siteUrl,
      });

      await sendTransactionalEmailTo({
        to: emailRaw,
        subject: "Your Syren Enquiry — We'll Message You Shortly",
        html: customerHtml,
        replyTo: getReplyToAddress(),
      });
    }

    try {
      if (supabaseAdmin) {
        const emailVal = emailRaw || `phone.${Date.now()}@booking.syren`;
        const tripDates =
          startDate || endDate
            ? `${startDate || ""}${endDate ? ` → ${endDate}` : ""}`.trim()
            : null;
        const messageParts = [
          `Package / event: ${data.experienceTitle}`,
          packageLabel ? `Package tier: ${packageLabel}` : null,
          showDate ? `Show date: ${showDate}` : null,
          `Travellers: ${data.travelers}`,
          hotelLevel ? `Hotel: ${hotelLevel}` : null,
          tickets ? `Tickets: ${tickets}` : null,
          extraNights ? `Extra nights: ${extraNights}` : null,
          occupancy ? `Occupancy: ${occupancy}` : null,
          transfer ? `Transfer: ${transfer}` : null,
          addOns.length ? `Add-ons: ${addOns.join(", ")}` : null,
          data.notes ? `Notes: ${data.notes}` : null,
        ]
          .filter(Boolean)
          .join(" | ");
        await supabaseAdmin.from("quote_requests").insert([
          {
            name: displayName,
            email: emailVal,
            phone: phoneE164,
            phone_e164: phoneE164,
            trip_dates: tripDates,
            message: messageParts,
            source: data.source_tag || "enquiry_sheet",
            source_tag: data.source_tag || null,
            idempotency_key: idempotencyKey,
            preferences: data.preferences ?? null,
            status: "pending",
          },
        ]);
      }
    } catch (e) {
      console.error("supabase insert error (booking):", e);
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Booking notify error:", err);
    return NextResponse.json({ ok: false, error: "Failed to send enquiry" }, { status: 500 });
  }
}
