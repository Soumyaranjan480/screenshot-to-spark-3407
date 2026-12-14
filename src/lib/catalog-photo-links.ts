export type SignedPhotoLink = {
  path: string | null;
  signedUrl: string | null;
};

const CATALOG_API_PATH = "/api/public/catalog-photo-links";
const LOVABLE_SITE_ORIGIN = "https://screenshot-to-spark-3407.lovable.app";

/** Use this app's server locally and on Lovable; external static deployments use its public API. */
export function getCatalogPhotoLinksEndpoint(hostname: string): string {
  const host = hostname.toLowerCase();
  const isLovableOrLocal =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".lovable.app");

  return isLovableOrLocal ? CATALOG_API_PATH : `${LOVABLE_SITE_ORIGIN}${CATALOG_API_PATH}`;
}

/** Fetch safe, short-lived links from the Lovable server for external static sites such as Netlify. */
export async function fetchPublishedPhotoLinks(hostname: string): Promise<Record<string, string>> {
  const response = await fetch(getCatalogPhotoLinksEndpoint(hostname), {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("Unable to load public design photos.");

  const payload: unknown = await response.json();
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) return {};

  return Object.fromEntries(
    Object.entries(payload).filter(
      (entry): entry is [string, string] =>
        entry[0].length > 0 && typeof entry[1] === "string" && entry[1].startsWith("https://"),
    ),
  );
}

/** Keep returned photo links limited to paths in the public designs list. */
export function mapPublishedPhotoLinks(
  publishedPaths: readonly string[],
  signedPhotos: readonly SignedPhotoLink[],
): Record<string, string> {
  const allowedPaths = new Set(publishedPaths);
  const entries: Array<[string, string]> = [];

  for (const photo of signedPhotos) {
    if (
      typeof photo.path === "string" &&
      allowedPaths.has(photo.path) &&
      typeof photo.signedUrl === "string" &&
      photo.signedUrl.length > 0
    ) {
      entries.push([photo.path, photo.signedUrl]);
    }
  }

  return Object.fromEntries(entries);
}