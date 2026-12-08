import { NextResponse } from "next/server";

/**
 * Tiny geo hint for the enquiry form's phone field: returns the visitor's
 * country (ISO 3166-1 alpha-2) from Vercel's `x-vercel-ip-country` header so the
 * country-code selector can default to something sensible. No IP is stored.
 */
export async function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country") || null;
  return NextResponse.json(
    { country },
    { headers: { "cache-control": "no-store" } }
  );
}
