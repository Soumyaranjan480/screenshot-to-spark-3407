import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mapPublishedPhotoLinks } from "./catalog-photo-links";

const DESIGN_BUCKET = "jewellery-photos";
const PHOTO_LINK_SECONDS = 60 * 60 * 24 * 7;

/** Mint links only for image paths belonging to designs visible in the public catalogue. */
export async function getPublishedDesignPhotoLinks(): Promise<Record<string, string>> {
  const supabaseUrl = process.env["SUPABASE_URL"];
  const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!supabaseUrl || !publishableKey) {
    throw new Error("The public photo service is not configured.");
  }

  const publicClient = createClient<Database>(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, key) => headers.set(key, value));
        }
        if (
          publishableKey.startsWith("sb_") &&
          headers.get("Authorization") === `Bearer ${publishableKey}`
        ) {
          headers.delete("Authorization");
        }
        headers.set("apikey", publishableKey);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { data: designs, error: designsError } = await publicClient
    .from("designs")
    .select("image_path")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (designsError || !designs) {
    throw new Error("Unable to load public design photos.");
  }

  const paths = [...new Set(designs.map((design) => design.image_path).filter((path) => path.length > 0))];
  if (paths.length === 0) return {};

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: signedPhotos, error: signingError } = await supabaseAdmin.storage
    .from(DESIGN_BUCKET)
    .createSignedUrls(paths, PHOTO_LINK_SECONDS);
  if (signingError || !signedPhotos) {
    throw new Error("Unable to prepare public design photos.");
  }

  return mapPublishedPhotoLinks(paths, signedPhotos);
}