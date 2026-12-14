import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/lib/catalog";
import { getCatalogPhotoLinksEndpoint, mapPublishedPhotoLinks } from "@/lib/catalog-photo-links";
import { mergeCatalog, nextDesignCode, type UploadedDesign } from "@/lib/live-catalog";

const up: UploadedDesign = {
  id: "1", code: "PJ-GN-999", name: "New", categorySlug: "gold-necklace-sets", image: "x",
  description: "", imagePath: "p", createdAt: "", uploaded: true,
};

describe("owner design manager", () => {
  it("only returns signed links for publicly listed design photos", () => {
    const links = mapPublishedPhotoLinks(
      ["gold-rings/published.jpg"],
      [
        { path: "gold-rings/published.jpg", signedUrl: "https://photos.example/published" },
        { path: "gold-rings/removed.jpg", signedUrl: "https://photos.example/removed" },
      ],
    );

    expect(links).toEqual({
      "gold-rings/published.jpg": "https://photos.example/published",
    });
  });

  it("uses the Lovable photo endpoint for static Netlify deployments", () => {
    expect(getCatalogPhotoLinksEndpoint("patra-jewellers.netlify.app")).toBe(
      "https://screenshot-to-spark-3407.lovable.app/api/public/catalog-photo-links",
    );
  });

  it("keeps local and Lovable preview requests on the current host", () => {
    expect(getCatalogPhotoLinksEndpoint("localhost")).toBe("/api/public/catalog-photo-links");
    expect(getCatalogPhotoLinksEndpoint("id-preview--abc.lovable.app")).toBe(
      "/api/public/catalog-photo-links",
    );
  });

  it("hides deleted sample designs", () => {
    const merged = mergeCatalog(PRODUCTS, { uploaded: [], hidden: ["PJ-GN-101"] });
    expect(merged.some((p) => p.code === "PJ-GN-101")).toBe(false);
    expect(merged.length).toBe(PRODUCTS.length - 1);
  });
  it("shows uploaded designs first", () => {
    expect(mergeCatalog(PRODUCTS, { uploaded: [up], hidden: [] })[0]!.code).toBe("PJ-GN-999");
  });
  it("gives the next code for the jewellery type", () => {
    expect(nextDesignCode("gold-necklace-sets", [...PRODUCTS, up])).toBe("PJ-GN-1000");
  });
});
