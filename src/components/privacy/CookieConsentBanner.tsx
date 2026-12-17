import { ShieldCheck } from "@phosphor-icons/react/dist/icons/ShieldCheck";
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  acceptedOptionalConsent,
  type ConsentCategory,
  type CookieConsentPreferences,
  getCookieConsent,
  rejectedOptionalConsent,
  saveCookieConsent,
} from "@/lib/privacyConsent";
import { routes } from "@/routes/routes";

type ConsentView = "banner" | "preferences";

const preferenceOptions: {
  category: ConsentCategory;
  description: string;
  label: string;
}[] = [
  {
    category: "analytics",
    label: "Analytics",
    description: "Measures aggregate visits and usage through Google Analytics.",
  },
  {
    category: "marketing",
    label: "Marketing",
    description: "Enables Meta Pixel campaign measurement and attribution.",
  },
  {
    category: "monitoring",
    label: "Optional monitoring",
    description: "Reports application errors through GlitchTip-compatible monitoring.",
  },
];

function getInitialPreferences() {
  return getCookieConsent()?.preferences ?? rejectedOptionalConsent;
}

export function CookieConsentBanner({ pt = false }: { pt?: boolean } = {}) {
  const [isVisible, setIsVisible] = useState(() => getCookieConsent() === null);
  const [view, setView] = useState<ConsentView>("banner");
  const [preferences, setPreferences] = useState<CookieConsentPreferences>(getInitialPreferences);

  const persistPreferences = (nextPreferences: CookieConsentPreferences) => {
    saveCookieConsent(nextPreferences);
    setPreferences(nextPreferences);
    setIsVisible(false);
    setView("banner");
  };

  const openPreferences = () => {
    setPreferences(getInitialPreferences());
    setView("preferences");
    setIsVisible(true);
  };

  const togglePreference = (category: ConsentCategory) => {
    setPreferences((current) => ({ ...current, [category]: !current[category] }));
  };

  if (!isVisible) {
    return (
      <button
        className="privacy-control"
        type="button"
        title={pt ? "Preferências de privacidade" : "Privacy choices"}
        aria-label={pt ? "Preferências de privacidade" : "Privacy choices"}
        onClick={openPreferences}
      >
        <ShieldCheck size={17} />
      </button>
    );
  }
  return (
    <section className={"consent " + view} aria-label={pt ? "Cookies" : "Cookie consent"}>
      <div>
        <p>
          <ShieldCheck size={16} /> {pt ? "Sua privacidade" : "Your privacy choices"}
        </p>
        {view === "banner" ? (
          <span>
            {pt
              ? "Métricas, marketing e monitoramento só com sua autorização. "
              : "Analytics, marketing and monitoring only with your permission. "}
            <Link to={routes.privacy}>{pt ? "Privacidade" : "Privacy policy"}</Link>
          </span>
        ) : (
          <div className="preferences-list">
            <small>
              {pt
                ? "O armazenamento essencial registra sua escolha."
                : "Essential storage remembers your choice."}
            </small>
            {preferenceOptions.map((option, index) => (
              <label key={option.category}>
                <input
                  checked={preferences[option.category]}
                  type="checkbox"
                  onChange={() => togglePreference(option.category)}
                />
                {pt
                  ? [
                      "Métricas de visitas pelo Google Analytics",
                      "Marketing e atribuição pelo Meta Pixel",
                      "Monitoramento opcional de erros pelo Sentry",
                    ][index]
                  : option.label + " · " + option.description}
              </label>
            ))}
          </div>
        )}
      </div>
      <div className="consent-buttons">
        {view === "banner" ? (
          <button type="button" onClick={() => setView("preferences")}>
            {pt ? "Gerenciar" : "Manage"}
          </button>
        ) : (
          <button type="button" onClick={() => persistPreferences(preferences)}>
            {pt ? "Salvar" : "Save choices"}
          </button>
        )}
        <button
          className="glass"
          type="button"
          onClick={() => persistPreferences(rejectedOptionalConsent)}
        >
          {pt ? "Recusar" : "Reject optional"}
        </button>
        <button
          className="glass"
          type="button"
          onClick={() => persistPreferences(acceptedOptionalConsent)}
        >
          {pt ? "Aceitar" : "Accept all"}
        </button>
      </div>
    </section>
  );
}
