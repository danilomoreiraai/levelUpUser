import type { Entry } from "@/data/portfolio";
import { routes } from "@/routes/routes";

function getLinkPageEditorUrl(): string | undefined {
  try {
    const url = new URL(import.meta.env.VITE_PERSONAL_LINK_ORIGIN ?? "");
    if (url.protocol === "https:" || url.protocol === "http:") return url.origin + "/admin";
  } catch {
    // When no external editor is configured, keep service details on this site.
  }
}

export function servicePath(id: string) {
  if (id === "linkPage" || id === "qrCode" || id === "urlShortener") return routes[id];
  return routes.services + "/" + encodeURIComponent(id);
}
export function destination(item: Entry) {
  return item.url || (item.id === "linkPage" ? getLinkPageEditorUrl() : undefined);
}
