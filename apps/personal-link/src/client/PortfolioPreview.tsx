import { useEffect, useRef, useState } from "react";
import type { Portfolio } from "../shared/portfolio";

function PreviewFrame({ origin, draft }: { origin: string; draft: Portfolio }) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "timeout">("loading");

  useEffect(() => {
    const timeout = window.setTimeout(() => setState("timeout"), 12_000);
    function onReady(event: MessageEvent) {
      const frame = iframe.current?.contentWindow;
      if (
        !frame ||
        event.origin !== origin ||
        event.source !== frame ||
        event.data?.type !== "portfolio-ready"
      )
        return;
      window.clearTimeout(timeout);
      frame.postMessage({ type: "portfolio-draft", draft }, origin);
      setState("ready");
    }

    window.addEventListener("message", onReady);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("message", onReady);
    };
  }, [origin, draft]);

  return (
    <div className="portfolio-frame">
      {state === "loading" && <div role="status">Abrindo a prévia privada…</div>}
      {state === "timeout" && (
        <div role="alert">A prévia não respondeu. Verifique a conexão e reinicie o simulador.</div>
      )}
      <iframe
        title="Simulador do portfólio"
        src={`${origin}/preview`}
        ref={iframe}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-same-origin"
        hidden={state !== "ready"}
      />
    </div>
  );
}

export function PortfolioPreview({
  origin,
  draft,
  onClose,
}: {
  origin: string;
  draft: Portfolio;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);

  return (
    <dialog
      className="portfolio-preview"
      ref={dialog}
      aria-labelledby="preview-title"
      onCancel={onClose}
      data-mobile={mobile}
    >
      <div className="portfolio-toolbar">
        <h2 id="preview-title">Prévia privada</h2>
        <div className="row-actions">
          <button
            type="button"
            className="button button--small"
            aria-pressed={mobile}
            onClick={() => setMobile(!mobile)}
          >
            Celular
          </button>
          <button
            type="button"
            className="button button--small"
            onClick={() => setAttempt(attempt + 1)}
          >
            Reiniciar
          </button>
          <button type="button" className="button button--primary button--small" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
      <PreviewFrame key={attempt} origin={origin} draft={draft} />
    </dialog>
  );
}
