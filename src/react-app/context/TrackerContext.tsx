import { createContext, useContext, ReactNode } from "react";
import { useLocalStorage } from "@/react-app/hooks/useLocalStorage";
import { TrackerState, WeekSchedule, Task, DayOfWeek, DailyProgress } from "@/react-app/types/tracker";

const emptySchedule: WeekSchedule = {
  monday: { tasks: [] },
  tuesday: { tasks: [] },
  wednesday: { tasks: [] },
  thursday: { tasks: [] },
  friday: { tasks: [] },
  saturday: { tasks: [] },
  sunday: { tasks: [] },
};

const initialState: TrackerState = {
  schedule: emptySchedule,
  progress: [],
};

interface TrackerContextType {
  state: TrackerState;
  addTask: (day: DayOfWeek, task: Omit<Task, "id">) => void;
  updateTask: (day: DayOfWeek, taskId: string, updates: Partial<Omit<Task, "id">>) => void;
  deleteTask: (day: DayOfWeek, taskId: string) => void;
  toggleTaskCompletion: (date: string, taskId: string) => void;
  isTaskCompleted: (date: string, taskId: string) => boolean;
  getProgressForDate: (date: string) => DailyProgress | undefined;
}

const TrackerContext = createContext<TrackerContextType | undefined>(undefined);

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useLocalStorage<TrackerState>("student-tracker", initialState);

  const addTask = (day: DayOfWeek, task: Omit<Task, "id">) => {
    const newTask: Task = {
      ...task,
      id: `${day}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: {
          tasks: [...prev.schedule[day].tasks, newTask],
        },
      },
    }));
  };

  const updateTask = (day: DayOfWeek, taskId: string, updates: Partial<Omit<Task, "id">>) => {
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: {
          tasks: prev.schedule[day].tasks.map((task) =>
            task.id === taskId ? { ...task, ...updates } : task
          ),
        },
      },
    }));
  };

  const deleteTask = (day: DayOfWeek, taskId: string) => {
    setState((prev) => ({
      ...prev,
      schedule: {
        ...prev.schedule,
        [day]: {
          tasks: prev.schedule[day].tasks.filter((task) => task.id !== taskId),
        },
      },
    }));
  };

  const toggleTaskCompletion = (date: string, taskId: string) => {
    setState((prev) => {
      const existingProgress = prev.progress.find((p) => p.date === date);
      
      if (existingProgress) {
        const isCompleted = existingProgress.completedTaskIds.includes(taskId);
        return {
          ...prev,
          progress: prev.progress.map((p) =>
            p.date === date
              ? {
                  ...p,
                  completedTaskIds: isCompleted
                    ? p.completedTaskIds.filter((id) => id !== taskId)
                    : [...p.completedTaskIds, taskId],
                }
              : p
          ),
        };
      }
      
      return {
        ...prev,
        progress: [...prev.progress, { date, completedTaskIds: [taskId] }],
      };
    });
  };

  const isTaskCompleted = (date: string, taskId: string): boolean => {
    const progress = state.progress.find((p) => p.date === date);
    return progress?.completedTaskIds.includes(taskId) ?? false;
  };

  const getProgressForDate = (date: string): DailyProgress | undefined => {
    return state.progress.find((p) => p.date === date);
  };

  return (
    <TrackerContext.Provider
      value={{
        state,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskCompletion,
        isTaskCompleted,
        getProgressForDate,
      }}
    >
      {children}
    </TrackerContext.Provider>
  );
}

export function useTracker() {
  const context = useContext(TrackerContext);
  if (context === undefined) {
    throw new Error("useTracker must be used within a TrackerProvider");
  }
  return context;
}
