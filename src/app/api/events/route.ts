import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const ALLOWED_EVENTS = new Set([
  "whatsapp_click",
  "waitlist_submit",
  "booking_form_submit",
  "form_open",
  "form_step_2",
  "form_step_3",
  "form_submit",
  "whatsapp_handoff",
]);

/**
 * Anonymous first-party event counter.
 *
 * Stores one row per event in the Supabase `site_events` table. No cookie, no
 * IP address and no user id are stored — only the event name, the page path and
 * the coarse country code Vercel derives from the request
 * (`x-vercel-ip-country`). This endpoint is cookieless and does not require
 * consent.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const eventName = typeof body?.event_name === "string" ? body.event_name : "";
    if (!ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const pagePath = typeof body?.page_path === "string" ? body.page_path.slice(0, 512) : null;
    const countryCode = req.headers.get("x-vercel-ip-country") || null;

    if (supabaseAdmin) {
      await supabaseAdmin
        .from("site_events")
        .insert([{ event_name: eventName, page_path: pagePath, country_code: countryCode }]);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
