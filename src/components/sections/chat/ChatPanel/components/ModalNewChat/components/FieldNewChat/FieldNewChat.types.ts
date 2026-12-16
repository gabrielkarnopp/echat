import type { ChangeEvent } from "react";

export interface FieldNewChatProps {
  label?: string;
  value: string;
  placeholder: string;
  multiline?: boolean;
  searchIcon?: boolean;
  autoFocus?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onEnter?: () => void;
}
