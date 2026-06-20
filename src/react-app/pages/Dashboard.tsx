import { useTracker } from "@/react-app/context/TrackerContext";
import { DAYS_OF_WEEK, DayOfWeek } from "@/react-app/types/tracker";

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

function getAcademicGrade(score: number): { label: string; color: string } {
  if (score >= 85) return { label: "Elite", color: "text-green-600" };
  if (score >= 70) return { label: "Good", color: "text-blue-600" };
  if (score >= 60) return { label: "Warning", color: "text-orange-500" };
  return { label: "Danger", color: "text-red-600" };
}

function getDisciplineGrade(score: number): { label: string; color: string } {
  if (score >= 90) return { label: "Solid Control", color: "text-green-600" };
  if (score >= 75) return { label: "Acceptable", color: "text-blue-600" };
  return { label: "Weak Routine", color: "text-red-600" };
}

export default function Dashboard() {
  const { state, isTaskCompleted } = useTracker();
  const weekDates = getWeekDates();

  let academicCompleted = 0;
  let academicTotal = 0;
  let disciplineCompleted = 0;
  let disciplineTotal = 0;

  weekDates.forEach(({ day, date }) => {
    const tasks = state.schedule[day].tasks;
    tasks.forEach((task) => {
      if (task.category === "academic") {
        academicTotal++;
        if (isTaskCompleted(date, task.id)) academicCompleted++;
      } else {
        disciplineTotal++;
        if (isTaskCompleted(date, task.id)) disciplineCompleted++;
      }
    });
  });

  const academicScore = calculateScore(academicCompleted, academicTotal);
  const disciplineScore = calculateScore(disciplineCompleted, disciplineTotal);
  const academicGrade = getAcademicGrade(academicScore);
  const disciplineGrade = getDisciplineGrade(disciplineScore);

  const today = new Date();
  const dayIndex = today.getDay();
  const currentDay = DAYS_OF_WEEK[dayIndex === 0 ? 6 : dayIndex - 1];
  const todayTasks = state.schedule[currentDay].tasks;
  const todayDate = today.toISOString().split("T")[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-foreground mb-8">Dashboard</h1>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-border rounded-lg p-6">
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Academic Score</h2>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-foreground">{academicScore}%</span>
            <span className={`text-sm font-medium ${academicGrade.color}`}>
              {academicGrade.label}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {academicCompleted} of {academicTotal} tasks completed this week
          </p>
        </div>

        <div className="bg-white border border-border rounded-lg p-6">
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Discipline Score</h2>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-bold text-foreground">{disciplineScore}%</span>
            <span className={`text-sm font-medium ${disciplineGrade.color}`}>
              {disciplineGrade.label}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {disciplineCompleted} of {disciplineTotal} tasks completed this week
          </p>
        </div>
      </div>

      <div className="bg-white border border-border rounded-lg p-6">
        <h2 className="text-lg font-medium text-foreground mb-4">Today's Tasks</h2>
        {todayTasks.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No tasks scheduled for today. Set up your schedule to get started.
          </p>
        ) : (
          <div className="space-y-2">
            {todayTasks.map((task) => {
              const completed = isTaskCompleted(todayDate, task.id);
              return (
                <div
                  key={task.id}
                  className={`flex items-center justify-between py-2 px-3 rounded ${
                    completed ? "bg-muted" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        task.category === "academic" ? "bg-blue-500" : "bg-green-500"
                      }`}
                    />
                    <span className={completed ? "text-muted-foreground line-through" : ""}>
                      {task.name}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">{task.duration} min</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
