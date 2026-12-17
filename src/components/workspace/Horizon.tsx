import { HalfMoon, SparkSolid, SunLight } from "iconoir-react";
import { type CSSProperties, useEffect, useState } from "react";

export function getHorizon(date: Date) {
  const hour = date.getHours();
  const localHour = hour + date.getMinutes() / 60;
  const isDay = hour >= 6 && hour < 18;
  const hoursSinceRise = isDay ? localHour - 6 : (localHour + 6) % 24;
  const phase = (hoursSinceRise / 12) * Math.PI;
  return {
    isDay,
    quarter: hour < 6 || hour >= 18 ? "night" : hour < 12 ? "morning" : "afternoon",
    x: 50 - Math.cos(phase) * 44,
    y: 80 - Math.sin(phase) * 62,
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

export function Horizon({ isDay, x, y }: ReturnType<typeof getHorizon>) {
  const position = { "--astro-x": `${x}%`, "--astro-y": `${y}%` } as CSSProperties;
  return (
    <div className="horizon" aria-hidden="true">
      <div className="horizon-line" />
      <div className="horizon-arc" />
      <div className="horizon-astro" data-astro={isDay ? "sun" : "moon"} style={position}>
        {isDay ? <SunLight /> : <HalfMoon />}
        {!isDay && (
          <span className="horizon-stars">
            <SparkSolid />
            <SparkSolid />
          </span>
        )}
      </div>
    </div>
  );
}
