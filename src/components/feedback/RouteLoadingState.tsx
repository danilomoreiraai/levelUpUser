import type { CSSProperties } from "react";
import "./route-loading.css";

const dotColors = [
  "#f43382",
  "#ff305e",
  "#ff4751",
  "#ff634f",
  "#ff845f",
  "#ff997b",
  "#ff997f",
  "#ffa5b4",
  "#fc85b4",
  "#f573c7",
  "#f564d8",
  "#db65e8",
  "#ac68e4",
  "#fff3ff",
  "#eadaff",
  "#d0baff",
  "#b799ff",
  "#b371ef",
  "#c854d5",
  "#da439f",
];

export function RouteLoadingState({
  pt = navigator.language.toLowerCase().startsWith("pt"),
}: {
  pt?: boolean;
} = {}) {
  const label = pt ? "Preparando seu espaço…" : "Getting your workspace ready…";
  return (
    <div className="route-loading" role="status">
      <div className="route-loading-ring" aria-hidden="true">
        {dotColors.map((color, index) => {
          const angle = (index / dotColors.length) * Math.PI * 2 - Math.PI / 2;
          const style = {
            "--dot-x": `${50 + Math.cos(angle) * 45}%`,
            "--dot-y": `${50 + Math.sin(angle) * 45}%`,
            "--dot-color": color,
          } as CSSProperties;
          return <span key={color} style={style} />;
        })}
      </div>
      <p>{label}</p>
    </div>
  );
}
