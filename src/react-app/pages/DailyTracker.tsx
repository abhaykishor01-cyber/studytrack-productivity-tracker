import { useState } from "react";
import { useTracker } from "@/react-app/context/TrackerContext";
import { DAYS_OF_WEEK, DAY_LABELS, DayOfWeek } from "@/react-app/types/tracker";
import { Checkbox } from "@/react-app/components/ui/checkbox";
import { ChevronLeft, ChevronRight } from "lucide-react";

function getDateForDay(referenceDate: Date, targetDay: DayOfWeek): string {
  const dayIndex = referenceDate.getDay();
  const mondayOffset = dayIndex === 0 ? -6 : 1 - dayIndex;
  const targetIndex = DAYS_OF_WEEK.indexOf(targetDay);
  
  const date = new Date(referenceDate);
  date.setDate(referenceDate.getDate() + mondayOffset + targetIndex);
  return date.toISOString().split("T")[0];
}

export default function DailyTracker() {
  const { state, isTaskCompleted, toggleTaskCompletion } = useTracker();
  const today = new Date();
  const dayIndex = today.getDay();
  const currentDay = DAYS_OF_WEEK[dayIndex === 0 ? 6 : dayIndex - 1];
  
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(currentDay);
  const [weekOffset, setWeekOffset] = useState(0);

  const referenceDate = new Date(today);
  referenceDate.setDate(today.getDate() + weekOffset * 7);
  
  const selectedDate = getDateForDay(referenceDate, selectedDay);
  const tasks = state.schedule[selectedDay].tasks;
  
  const academicTasks = tasks.filter((t) => t.category === "academic");
  const disciplineTasks = tasks.filter((t) => t.category === "discipline");

  const weekStart = new Date(referenceDate);
  const mondayOffset = weekStart.getDay() === 0 ? -6 : 1 - weekStart.getDay();
  weekStart.setDate(weekStart.getDate() + mondayOffset);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const formatDateRange = () => {
    const startMonth = weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const endMonth = weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `${startMonth} - ${endMonth}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-foreground">Daily Tracker</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            className="p-2 hover:bg-muted rounded-md"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-muted-foreground min-w-[140px] text-center">
            {formatDateRange()}
          </span>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            className="p-2 hover:bg-muted rounded-md"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
        {DAYS_OF_WEEK.map((day) => {
          const isSelected = selectedDay === day;
          const isToday = day === currentDay && weekOffset === 0;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex-shrink-0 ${
                isSelected
                  ? "bg-foreground text-background"
                  : isToday
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {DAY_LABELS[day].slice(0, 3)}
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-border rounded-lg">
        <div className="p-4 border-b border-border">
          <h2 className="font-medium text-foreground">{DAY_LABELS[selectedDay]}</h2>
          <p className="text-sm text-muted-foreground">{selectedDate}</p>
        </div>

        {tasks.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <p>No tasks scheduled for {DAY_LABELS[selectedDay]}.</p>
            <p className="text-sm mt-1">Go to Schedule Setup to add tasks.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {academicTasks.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Academic</h3>
                <div className="space-y-3">
                  {academicTasks.map((task) => {
                    const completed = isTaskCompleted(selectedDate, task.id);
                    return (
                      <label
                        key={task.id}
                        className="flex items-center gap-3 cursor-pointer group"
                      >
                        <Checkbox
                          checked={completed}
                          onCheckedChange={() => toggleTaskCompletion(selectedDate, task.id)}
                        />
                        <span
                          className={`flex-1 ${
                            completed ? "text-muted-foreground line-through" : ""
                          }`}
                        >
                          {task.name}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {task.duration} min
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {disciplineTasks.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">Discipline</h3>
                <div className="space-y-3">
                  {disciplineTasks.map((task) => {
                    const completed = isTaskCompleted(selectedDate, task.id);
                    return (
                      <label
                        key={task.id}
                        className="flex items-center gap-3 cursor-pointer group"
                      >
                        <Checkbox
                          checked={completed}
                          onCheckedChange={() => toggleTaskCompletion(selectedDate, task.id)}
                        />
                        <span
                          className={`flex-1 ${
                            completed ? "text-muted-foreground line-through" : ""
                          }`}
                        >
                          {task.name}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {task.duration} min
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
