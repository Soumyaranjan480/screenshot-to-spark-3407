import { createFileRoute } from "@tanstack/react-router";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Accept, Content-Type",
  "Cache-Control": "public, max-age=60",
};

export const Route = createFileRoute("/api/public/catalog-photo-links")({
  server: {
    handlers: {
      OPTIONS: () => new Response(null, { status: 204, headers: corsHeaders }),
      GET: async () => {
        try {
          const { getPublishedDesignPhotoLinks } = await import("@/lib/catalog-images.server");
          return Response.json(await getPublishedDesignPhotoLinks(), { headers: corsHeaders });
        } catch {
          return Response.json(
            { error: "Public design photos are temporarily unavailable." },
            { status: 503, headers: corsHeaders },
          );
        }
      },
    },
  },
});