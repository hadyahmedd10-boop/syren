import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/supabaseServer";
import { events } from "@/data/events";
import { festivalPackages } from "@/data/festivalPackages";
import {
  getAllMergedPackages,
  normalizeOverrides,
  OVERRIDES_FILE_PATH,
  type OverridesFile,
  type StoredPackage,
} from "@/lib/packageStore";
import { readRepoTextFile, repoWritesConfigured, writeRepoTextFile } from "@/lib/repoContent";

async function loadOverrides(): Promise<OverridesFile> {
  const file = await readRepoTextFile(OVERRIDES_FILE_PATH);
  if (!file) return { packages: {} };
  try {
    return normalizeOverrides(JSON.parse(file.content));
  } catch {
    return { packages: {} };
  }
}

/** List every package (generated + admin overrides) for the admin index. */
export async function GET() {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const overrides = await loadOverrides();
    const merged = getAllMergedPackages();

    const packages = merged.map((pkg) => {
      const stored = overrides.packages[pkg.id];
      return {
        id: pkg.id,
        eventSlug: pkg.eventSlug,
        name: pkg.name,
        tier: pkg.tier,
        region: pkg.region,
        status: pkg.status,
        priceFrom: pkg.priceFrom,
        nights: pkg.nights,
        itineraryDays: pkg.itinerary.length,
        imagesCount: pkg.itinerary.reduce((total, day) => total + (day.images?.length ?? 0), 0),
        isCustom: stored?.kind === "custom",
        hasOverride: Boolean(stored),
      };
    });

    return NextResponse.json({
      writesConfigured: repoWritesConfigured(),
      events: events.map((event) => ({
        slug: event.slug,
        title: event.title,
        displayDate: event.displayDate ?? event.date,
      })),
      packages,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Create a new custom package (stored only in the override file). */
export async function POST(req: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await req.json()) as {
      eventSlug?: string;
      tier?: string;
      name?: string;
    };

    const eventSlug = (body.eventSlug ?? "").trim();
    const tier = body.tier ?? "essentials";
    if (!eventSlug) return NextResponse.json({ error: "Event is required" }, { status: 400 });
    if (!events.some((event) => event.slug === eventSlug)) {
      return NextResponse.json({ error: "Unknown event" }, { status: 400 });
    }

    const id = `${eventSlug}-${tier}-custom`;
    const overrides = await loadOverrides();
    if (overrides.packages[id] || festivalPackages.some((pkg) => pkg.id === id)) {
      return NextResponse.json({ error: "A package with that id already exists" }, { status: 409 });
    }

    const record: StoredPackage = {
      kind: "custom",
      eventSlug,
      tier: tier as StoredPackage["tier"],
      name: (body.name ?? "").trim() || undefined,
      intro: "",
      status: "enquire",
      priceFrom: null,
      deposit: null,
      nights: 3,
      itinerary: [],
      updatedAt: new Date().toISOString(),
    };

    overrides.packages[id] = record;
    await writeRepoTextFile(
      OVERRIDES_FILE_PATH,
      `${JSON.stringify(overrides, null, 2)}\n`,
      `admin: create package ${id}`
    );

    return NextResponse.json({ id });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
