import type { IconProps } from "./Icon.types";
import { ICON_PATHS, ICON_VIEWBOX } from "./configs/configIcon";

// Ícones do google/material-design-icons (padrão do projeto). SVGs em src/assets/material-icons,
// paths consolidados em configs/configIcon.ts. Para adicionar um ícone, baixe o SVG e inclua-o no mapa.
export default function Icon({ name, size = 24, color = "currentColor", label }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={ICON_VIEWBOX[name] ?? "0 0 24 24"}
      fill={color}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      style={{ flexShrink: 0, display: "block" }}
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
