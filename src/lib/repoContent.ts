/**
 * Repository content access for the admin workflow.
 *
 * The site is static: itinerary overrides live in `src/data/itineraryOverrides.json`
 * and photos live under `public/images/festival-packages/`. In production the
 * filesystem is read-only, so writes are committed straight to the `main` branch
 * through the GitHub Contents API, which triggers the normal Vercel deploy.
 *
 * In local development (no `GITHUB_TOKEN`) the same calls read and write the
 * working tree directly, so the workflow can be exercised without a token and
 * the change can be committed by hand as usual.
 */

import fs from "fs";
import path from "path";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO || "hadyahmedd10-boop/syren";
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || "main";
const API = "https://api.github.com";

export function repoWritesConfigured(): boolean {
  return Boolean(GITHUB_TOKEN);
}

export type RepoFile = { content: string; sha: string };

function ghHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "syren-admin",
  };
}

function localPath(repoPath: string): string {
  return path.join(process.cwd(), repoPath);
}

/** Read a text file, returning its contents and blob sha (null when missing). */
export async function readRepoTextFile(repoPath: string): Promise<RepoFile | null> {
  if (!GITHUB_TOKEN) {
    const abs = localPath(repoPath);
    if (!fs.existsSync(abs)) return null;
    return { content: fs.readFileSync(abs, "utf-8"), sha: "" };
  }

  const res = await fetch(
    `${API}/repos/${GITHUB_REPO}/contents/${repoPath}?ref=${GITHUB_BRANCH}`,
    { headers: ghHeaders(), cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const json = (await res.json()) as { content: string; sha: string };
  return {
    content: Buffer.from(json.content, "base64").toString("utf-8"),
    sha: json.sha,
  };
}

async function githubGetSha(repoPath: string): Promise<string | null> {
  const res = await fetch(
    `${API}/repos/${GITHUB_REPO}/contents/${repoPath}?ref=${GITHUB_BRANCH}`,
    { headers: ghHeaders(), cache: "no-store" }
  );
  if (res.status === 404) return null;
  if (!res.ok) return null;
  const json = (await res.json()) as { sha?: string };
  return json.sha ?? null;
}

async function githubPutFile(
  repoPath: string,
  contentBase64: string,
  message: string
): Promise<void> {
  const sha = await githubGetSha(repoPath);
  const res = await fetch(`${API}/repos/${GITHUB_REPO}/contents/${repoPath}`, {
    method: "PUT",
    headers: { ...ghHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      content: contentBase64,
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`GitHub write failed (${res.status}) ${detail}`);
  }
}

/** Write (create or update) a UTF-8 text file. */
export async function writeRepoTextFile(
  repoPath: string,
  content: string,
  message: string
): Promise<void> {
  if (!GITHUB_TOKEN) {
    const abs = localPath(repoPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, "utf-8");
    return;
  }
  await githubPutFile(repoPath, Buffer.from(content, "utf-8").toString("base64"), message);
}

/** Write (create or update) a binary file. */
export async function writeRepoBinaryFile(
  repoPath: string,
  content: Buffer,
  message: string
): Promise<void> {
  if (!GITHUB_TOKEN) {
    const abs = localPath(repoPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
    return;
  }
  await githubPutFile(repoPath, content.toString("base64"), message);
}

/** Delete a file. Missing files are treated as already deleted. */
export async function deleteRepoFile(repoPath: string, message: string): Promise<void> {
  if (!GITHUB_TOKEN) {
    const abs = localPath(repoPath);
    if (fs.existsSync(abs)) fs.rmSync(abs);
    return;
  }
  const sha = await githubGetSha(repoPath);
  if (!sha) return;
  const res = await fetch(`${API}/repos/${GITHUB_REPO}/contents/${repoPath}`, {
    method: "DELETE",
    headers: { ...ghHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ message, sha, branch: GITHUB_BRANCH }),
  });
  if (!res.ok && res.status !== 404) {
    const detail = await res.text();
    throw new Error(`GitHub delete failed (${res.status}) ${detail}`);
  }
}
