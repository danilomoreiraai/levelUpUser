import { lazy, Suspense, useEffect, useState } from "react";
import { ProductionErrorBoundary } from "@/components/feedback/ProductionErrorBoundary";
import { RouteLoadingState } from "@/components/feedback/RouteLoadingState";
import { initialPortfolio, type Portfolio } from "@/data/portfolio";

const Workspace = lazy(() =>
  import("@/pages/Workspace").then((module) => ({ default: module.Workspace })),
);

function PortfolioApp({ preview }: { preview: boolean }) {
  const [data, setData] = useState<Portfolio | null>(preview ? null : initialPortfolio);
  useEffect(() => {
    if (preview) {
      const expected = import.meta.env.VITE_PERSONAL_LINK_ORIGIN;
      if (!expected || window.parent === window) return;
      let origin: string;
      try {
        origin = new URL(expected).origin;
      } catch {
        return;
      }
      function receive(event: MessageEvent) {
        if (
          event.origin === origin &&
          event.source === window.parent &&
          event.data?.type === "portfolio-draft" &&
          event.data.draft
        ) {
          setData(event.data.draft);
        }
      }
      window.addEventListener("message", receive);
      window.parent.postMessage({ type: "portfolio-ready" }, origin);
      return () => window.removeEventListener("message", receive);
    }
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch("/api/public/portfolio", {
          credentials: "omit",
          signal: controller.signal,
        });
        if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
          const published = await response.json();
          if (published?.brand && Array.isArray(published.rules)) setData(published);
        }
      } catch {
        // The last known catalog (or the bundled public version) stays available offline.
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [preview]);
  if (!data) return <p className="p-8">Abra a prévia pelo painel do portfólio.</p>;
  return (
    <Suspense fallback={<RouteLoadingState />}>
      <Workspace data={data} preview={preview} />
    </Suspense>
  );
}
export function App({ preview = false }: { preview?: boolean }) {
  return (
    <ProductionErrorBoundary>
      <PortfolioApp preview={preview} />
    </ProductionErrorBoundary>
  );
}
