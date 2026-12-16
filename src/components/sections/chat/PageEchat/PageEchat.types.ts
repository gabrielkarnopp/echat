export type EchatAppId = "echat" | "elleven" | "explorar" | "arquivadas" | "favoritos";

export interface EchatApp {
  id: EchatAppId;
  label: string;
  badge?: number;
}

export interface NavBarIconProps {
  app: EchatAppId;
  label: string;
  selected: boolean;
  badge?: number;
  onSelect: () => void;
}
