export type HomeTabId = "widgets" | "activities" | "echat" | "agenda" | "email";

export interface HomeTab {
  id: HomeTabId;
  label: string;
}

export interface StatusWidgetData {
  id: string;
  title: string;
  late: number;
  today: number;
  onTime: number;
  extra?: boolean;
}

export interface StatusLabels {
  late: string;
  today: string;
  onTime: string;
}

export interface TimelineEntry {
  id: string;
  title: string;
  time: string;
  description: string;
}

export interface TimelineDay {
  date: string;
  entries: TimelineEntry[];
}

export interface PerformanceRow {
  id: string;
  label: string;
  value: number;
  duration: string;
  color: string;
}

export interface DisconnectReason {
  id: string;
  label: string;
  count: number;
  percent: number;
  color: string;
}
