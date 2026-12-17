import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router-dom";

import { App } from "@/app/App";
import { initChunkRecovery } from "@/lib/chunkRecovery";
import { initMonitoring, initMonitoringConsentListener } from "@/lib/monitoring";
import { initTelemetryConsent } from "@/lib/telemetry";
import { initTrackingConsent } from "@/lib/tracking";
import "@/styles/globals.css";

const preview = window.location.pathname === "/preview";
const Router = preview ? MemoryRouter : BrowserRouter;
if (!preview) {
  initChunkRecovery();
  initMonitoring();
  initMonitoringConsentListener();
  initTrackingConsent();
  initTelemetryConsent();
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element #root not found in index.html");
}

createRoot(rootElement).render(
  <StrictMode>
    <Router>
      <App preview={preview} />
    </Router>
  </StrictMode>,
);
