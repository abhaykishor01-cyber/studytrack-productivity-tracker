export type TaskCategory = "academic" | "discipline";

export interface Task {
  id: string;
  name: string;
  duration: number; // in minutes
  category: TaskCategory;
}

export interface DaySchedule {
  tasks: Task[];
}

export type WeekSchedule = {
  [key in DayOfWeek]: DaySchedule;
};

export type DayOfWeek = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface DailyProgress {
  date: string; // ISO date string YYYY-MM-DD
  completedTaskIds: string[];
}

export interface TrackerState {
  schedule: WeekSchedule;
  progress: DailyProgress[];
}

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "monday",
  "tuesday", 
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday"
];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday"
};
