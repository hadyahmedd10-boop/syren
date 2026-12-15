import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminUser } from "@/lib/supabaseServer";
import { getLandingPathForEventSlug } from "@/data/festivalPackages";
import {
  getAllMergedPackages,
  normalizeOverrides,
  OVERRIDES_FILE_PATH,
  type OverridesFile,
  type StoredDay,
  type StoredPackage,
} from "@/lib/packageStore";
import {
  deleteRepoFile,
  readRepoTextFile,
  repoWritesConfigured,
  writeRepoTextFile,
} from "@/lib/repoContent";

async function loadOverrides(): Promise<OverridesFile> {
  const file = await readRepoTextFile(OVERRIDES_FILE_PATH);
  if (!file) return { packages: {} };
  try {
    return normalizeOverrides(JSON.parse(file.content));
  } catch {
    return { packages: {} };
  }
}

function collectImagePaths(record: StoredPackage | undefined): Set<string> {
  const paths = new Set<string>();
  for (const day of record?.itinerary ?? []) {
    for (const image of day.images ?? []) {
      if (image?.path) paths.add(image.path);
    }
  }
  return paths;
}

type Props = { params: Promise<{ packageId: string }> };

export async function GET(_req: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { packageId } = await params;
  const merged = getAllMergedPackages().find((pkg) => pkg.id === packageId);
  if (!merged) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  const overrides = await loadOverrides();
  const stored = overrides.packages[packageId];

  const itinerary: StoredDay[] = merged.itinerary.map((day) => ({
    day: day.day,
    title: day.title,
    description: day.description,
    badge: day.badge ?? "",
    images: day.images ?? [],
  }));

  return NextResponse.json({
    id: merged.id,
    eventSlug: merged.eventSlug,
    tier: merged.tier,
    region: merged.region,
    name: merged.name,
    intro: merged.intro,
    status: merged.status,
    priceFrom: merged.priceFrom,
    deposit: merged.deposit,
    nights: merged.nights,
    isCustom: stored?.kind === "custom",
    hasOverride: Boolean(stored),
    writesConfigured: repoWritesConfigured(),
    itinerary,
  });
}

export async function PUT(req: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { packageId } = await params;

  try {
    const body = (await req.json()) as Partial<StoredPackage>;
    const overrides = await loadOverrides();
    const previous = overrides.packages[packageId];
    const isCustom = previous?.kind === "custom";
    const eventSlug = (body.eventSlug ?? previous?.eventSlug ?? "").trim();
    if (!eventSlug) return NextResponse.json({ error: "Event is required" }, { status: 400 });

    const itinerary: StoredDay[] = (body.itinerary ?? []).map((day, index) => ({
      day: index + 1,
      title: (day.title ?? "").trim(),
      description: (day.description ?? "").trim(),
      badge: day.badge === "Included" || day.badge === "Optional" ? day.badge : "",
      images: (day.images ?? []).filter((image) => image?.url && image?.path),
    }));

    const record: StoredPackage = {
      kind: isCustom ? "custom" : "override",
      eventSlug,
      name: body.name?.trim() || undefined,
      intro: typeof body.intro === "string" ? body.intro : previous?.intro,
      status: body.status,
      priceFrom: body.priceFrom ?? null,
      deposit: body.deposit ?? null,
      nights: typeof body.nights === "number" ? body.nights : previous?.nights,
      tier: body.tier ?? previous?.tier,
      itinerary,
      updatedAt: new Date().toISOString(),
    };

    overrides.packages[packageId] = record;
    await writeRepoTextFile(
      OVERRIDES_FILE_PATH,
      `${JSON.stringify(overrides, null, 2)}\n`,
      `admin: update package ${packageId}`
    );

    // Remove photos that are no longer referenced (deleted or replaced).
    const before = collectImagePaths(previous);
    const after = collectImagePaths(record);
    for (const imagePath of before) {
      if (!after.has(imagePath)) {
        await deleteRepoFile(imagePath, `admin: remove unused photo for ${packageId}`);
      }
    }

    revalidatePath(getLandingPathForEventSlug(eventSlug));
    revalidatePath("/festival-travel-egypt");

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Remove an override entirely, reverting the package to its generated state. */
export async function DELETE(_req: Request, { params }: Props) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { packageId } = await params;

  try {
    const overrides = await loadOverrides();
    const previous = overrides.packages[packageId];
    delete overrides.packages[packageId];

    await writeRepoTextFile(
      OVERRIDES_FILE_PATH,
      `${JSON.stringify(overrides, null, 2)}\n`,
      `admin: reset package ${packageId}`
    );

    for (const imagePath of collectImagePaths(previous)) {
      await deleteRepoFile(imagePath, `admin: remove photo for ${packageId}`);
    }

    if (previous?.eventSlug) {
      revalidatePath(getLandingPathForEventSlug(previous.eventSlug));
      revalidatePath("/festival-travel-egypt");
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
