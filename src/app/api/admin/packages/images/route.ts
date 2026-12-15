import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/supabaseServer";
import { IMAGES_PUBLIC_PREFIX, IMAGES_REPO_DIR } from "@/lib/packageStore";
import { deleteRepoFile, repoWritesConfigured, writeRepoBinaryFile } from "@/lib/repoContent";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB per photo

const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Upload one itinerary photo. Returns the public URL and repo path. */
export async function POST(req: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!repoWritesConfigured()) {
    return NextResponse.json(
      { error: "Image uploads are disabled: GITHUB_TOKEN is not configured." },
      { status: 503 }
    );
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const packageId = String(form.get("packageId") ?? "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (!/^[a-z0-9-]+$/i.test(packageId)) {
      return NextResponse.json({ error: "Invalid package id" }, { status: 400 });
    }

    const extension = EXTENSION_BY_TYPE[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: "Unsupported file type. Use JPG, PNG, WebP or AVIF." },
        { status: 415 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Photo is larger than 8 MB." }, { status: 413 });
    }

    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const fileName = `${unique}.${extension}`;
    const repoPath = `${IMAGES_REPO_DIR}/${packageId}/${fileName}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeRepoBinaryFile(repoPath, buffer, `admin: upload photo for ${packageId}`);

    return NextResponse.json({
      url: `${IMAGES_PUBLIC_PREFIX}/${packageId}/${fileName}`,
      path: repoPath,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Delete one uploaded photo by its repo path. */
export async function DELETE(req: Request) {
  const user = await getAdminUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const repoPath = new URL(req.url).searchParams.get("path") ?? "";
  if (!repoPath.startsWith(`${IMAGES_REPO_DIR}/`)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    await deleteRepoFile(repoPath, "admin: delete photo");
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
