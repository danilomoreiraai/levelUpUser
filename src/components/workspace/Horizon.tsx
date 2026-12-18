import { HalfMoon, SparkSolid, SunLight } from "iconoir-react";
import { type CSSProperties, type MouseEvent, useEffect, useState } from "react";

export function getHorizon(date: Date) {
  const hour = date.getHours();
  const localHour = hour + date.getMinutes() / 60;
  const isDay = hour >= 6 && hour < 18;
  const hoursSinceRise = isDay ? localHour - 6 : (localHour + 6) % 24;
  const horizontal = Math.cos((hoursSinceRise / 12) * Math.PI);
  return {
    isDay,
    quarter: hour < 6 || hour >= 18 ? "night" : hour < 12 ? "morning" : "afternoon",
    x: 50 - horizontal * 44,
    // Match the quadratic SVG arc, from y=80 at the ends to y=18 at its crest.
    y: 18 + horizontal ** 2 * 62,
  } as const;
}

export function useHorizon() {
  const [horizon, setHorizon] = useState(() => getHorizon(new Date()));

  useEffect(() => {
    const refresh = () => setHorizon(getHorizon(new Date()));
    const interval = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return horizon;
}

type HorizonProps = Pick<ReturnType<typeof getHorizon>, "x" | "y"> & {
  isLight: boolean;
  pt: boolean;
  onToggle: (button: HTMLButtonElement) => void;
};

export function Horizon({ isLight, x, y, pt, onToggle }: HorizonProps) {
  function toggle(event: MouseEvent<HTMLButtonElement>) {
    onToggle(event.currentTarget);
  }
  const position = { "--astro-x": `${x}%`, "--astro-y": `${y}%` } as CSSProperties;
  return (
    <div className="horizon">
      <div className="horizon-line" aria-hidden="true" />
      <svg
        className="horizon-arc"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M 6 80 Q 50 -44 94 80" vectorEffect="non-scaling-stroke" />
      </svg>
      <button
        type="button"
        className="horizon-astro"
        aria-label={pt ? "Tema escuro" : "Dark theme"}
        aria-pressed={!isLight}
        data-astro={isLight ? "sun" : "moon"}
        style={position}
        onClick={toggle}
      >
        {isLight ? <SunLight aria-hidden="true" /> : <HalfMoon aria-hidden="true" />}
        {!isLight && (
          <span className="horizon-stars" aria-hidden="true">
            <SparkSolid />
            <SparkSolid />
          </span>
        )}
      </button>
    </div>
  );
}
