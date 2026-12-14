import { createServerFn } from "@tanstack/react-start";
import { getPublishedDesignPhotoLinks } from "./catalog-images.server";

export const getPublishedDesignPhotoLinksFn = createServerFn({ method: "GET" }).handler(async () => {
  return getPublishedDesignPhotoLinks();
});