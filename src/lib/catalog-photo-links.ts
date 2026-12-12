export type SignedPhotoLink = {
  path: string | null;
  signedUrl: string | null;
};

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