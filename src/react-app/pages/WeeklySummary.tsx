import { useTracker } from "@/react-app/context/TrackerContext";
import { DAYS_OF_WEEK, DayOfWeek, Task } from "@/react-app/types/tracker";

function getWeekDates(): { day: DayOfWeek; date: string }[] {
  const today = new Date();
  const dayIndex = today.getDay();
  const mondayOffset = dayIndex === 0 ? -6 : 1 - dayIndex;
  
  return DAYS_OF_WEEK.map((day, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + mondayOffset + index);
    return {
      day,
      date: date.toISOString().split("T")[0],
    };
  });
}

function calculateScore(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

function getAcademicGrade(score: number): { label: string; color: string; bg: string } {
  if (score >= 85) return { label: "Elite", color: "text-green-700", bg: "bg-green-50" };
  if (score >= 70) return { label: "Good", color: "text-blue-700", bg: "bg-blue-50" };
  if (score >= 60) return { label: "Warning", color: "text-orange-700", bg: "bg-orange-50" };
  return { label: "Danger", color: "text-red-700", bg: "bg-red-50" };
}

function getDisciplineGrade(score: number): { label: string; color: string; bg: string } {
  if (score >= 90) return { label: "Solid Control", color: "text-green-700", bg: "bg-green-50" };
  if (score >= 75) return { label: "Acceptable", color: "text-blue-700", bg: "bg-blue-50" };
  return { label: "Weak Routine", color: "text-red-700", bg: "bg-red-50" };
}

interface TaskStats {
  task: Task;
  day: DayOfWeek;
  completed: number;
  total: number;
  rate: number;
}

export default function WeeklySummary() {
  const { state, isTaskCompleted } = useTracker();
  const weekDates = getWeekDates();

  let academicCompleted = 0;
  let academicTotal = 0;
  let disciplineCompleted = 0;
  let disciplineTotal = 0;

  const taskStats: TaskStats[] = [];

  weekDates.forEach(({ day, date }) => {
    const tasks = state.schedule[day].tasks;
    tasks.forEach((task) => {
      const completed = isTaskCompleted(date, task.id) ? 1 : 0;
      
      if (task.category === "academic") {
        academicTotal++;
        academicCompleted += completed;
      } else {
        disciplineTotal++;
        disciplineCompleted += completed;
      }

      taskStats.push({
        task,
        day,
        completed,
        total: 1,
        rate: completed * 100,
      });
    });
  });

  const academicScore = calculateScore(academicCompleted, academicTotal);
  const disciplineScore = calculateScore(disciplineCompleted, disciplineTotal);
  const academicGrade = getAcademicGrade(academicScore);
  const disciplineGrade = getDisciplineGrade(disciplineScore);

  // Group tasks by name to calculate overall completion rate
  const taskGroups = new Map<string, { completed: number; total: number; category: string }>();
  taskStats.forEach((stat) => {
    const key = stat.task.name;
    const existing = taskGroups.get(key) || { completed: 0, total: 0, category: stat.task.category };
    taskGroups.set(key, {
      completed: existing.completed + stat.completed,
      total: existing.total + 1,
      category: stat.task.category,
    });
  });

  const weakestTasks = Array.from(taskGroups.entries())
    .map(([name, stats]) => ({
      name,
      category: stats.category,
      rate: Math.round((stats.completed / stats.total) * 100),
      completed: stats.completed,
      total: stats.total,
    }))
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 5);

  const hasData = academicTotal > 0 || disciplineTotal > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-foreground mb-8">Weekly Summary</h1>

      {!hasData ? (
        <div className="bg-white border border-border rounded-lg p-8 text-center">
          <p className="text-muted-foreground">
            No data available. Set up your schedule and track your tasks to see your weekly summary.
          </p>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className={`border border-border rounded-lg p-6 ${academicGrade.bg}`}>
              <h2 className="text-sm font-medium text-muted-foreground mb-2">Academic Score</h2>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-foreground">{academicScore}%</span>
                <span className={`text-sm font-semibold ${academicGrade.color}`}>
                  {academicGrade.label}
                </span>
              </div>
              <div className="mt-4 bg-white/50 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${academicScore}%` }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {academicCompleted} of {academicTotal} tasks completed
              </p>
            </div>

            <div className={`border border-border rounded-lg p-6 ${disciplineGrade.bg}`}>
              <h2 className="text-sm font-medium text-muted-foreground mb-2">Discipline Score</h2>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-foreground">{disciplineScore}%</span>
                <span className={`text-sm font-semibold ${disciplineGrade.color}`}>
                  {disciplineGrade.label}
                </span>
              </div>
              <div className="mt-4 bg-white/50 rounded-full h-2 overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all"
                  style={{ width: `${disciplineScore}%` }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {disciplineCompleted} of {disciplineTotal} tasks completed
              </p>
            </div>
          </div>

          {weakestTasks.length > 0 && (
            <div className="bg-white border border-border rounded-lg p-6">
              <h2 className="text-lg font-medium text-foreground mb-4">Tasks Needing Attention</h2>
              <div className="space-y-3">
                {weakestTasks.map((task, index) => {
                  const isWeakest = index === 0 && task.rate < 100;
                  return (
                    <div
                      key={task.name}
                      className={`flex items-center justify-between py-2 px-3 rounded ${
                        isWeakest ? "bg-red-50" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            task.category === "academic" ? "bg-blue-500" : "bg-green-500"
                          }`}
                        />
                        <span className={isWeakest ? "text-red-700 font-medium" : ""}>
                          {task.name}
                        </span>
                      </div>
                      <span
                        className={`text-sm font-medium ${
                          isWeakest ? "text-red-700" : "text-muted-foreground"
                        }`}
                      >
                        {task.rate}% ({task.completed}/{task.total})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
