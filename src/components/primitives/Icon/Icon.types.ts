import type { ICON_PATHS } from "./configs/configIcon";

export type IconName = keyof typeof ICON_PATHS;

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  label?: string;
}
