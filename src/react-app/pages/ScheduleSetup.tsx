import { useState } from "react";
import { useTracker } from "@/react-app/context/TrackerContext";
import { DAYS_OF_WEEK, DAY_LABELS, DayOfWeek, TaskCategory, Task } from "@/react-app/types/tracker";
import { Button } from "@/react-app/components/ui/button";
import { Input } from "@/react-app/components/ui/input";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

const ACADEMIC_SUGGESTIONS = [
  "DSA Practice",
  "Calculus Study",
  "Thermodynamics",
  "Manufacturing",
  "Revision",
  "PYQ Practice",
];

const DISCIPLINE_SUGGESTIONS = [
  "Wake early",
  "Gym",
  "Sleep before target time",
  "Reading",
  "Drink water",
  "No phone during study",
];

export default function ScheduleSetup() {
  const { state, addTask, updateTask, deleteTask } = useTracker();
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>("monday");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  
  const [taskName, setTaskName] = useState("");
  const [taskDuration, setTaskDuration] = useState("");
  const [taskCategory, setTaskCategory] = useState<TaskCategory>("academic");

  const [editName, setEditName] = useState("");
  const [editDuration, setEditDuration] = useState("");

  const tasks = state.schedule[selectedDay].tasks;
  const academicTasks = tasks.filter((t) => t.category === "academic");
  const disciplineTasks = tasks.filter((t) => t.category === "discipline");

  const handleAddTask = () => {
    if (!taskName.trim() || !taskDuration) return;
    
    addTask(selectedDay, {
      name: taskName.trim(),
      duration: parseInt(taskDuration, 10),
      category: taskCategory,
    });
    
    setTaskName("");
    setTaskDuration("");
    setShowAddForm(false);
  };

  const handleStartEdit = (task: Task) => {
    setEditingTask(task.id);
    setEditName(task.name);
    setEditDuration(task.duration.toString());
  };

  const handleSaveEdit = (taskId: string) => {
    if (!editName.trim() || !editDuration) return;
    
    updateTask(selectedDay, taskId, {
      name: editName.trim(),
      duration: parseInt(editDuration, 10),
    });
    
    setEditingTask(null);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setTaskName(suggestion);
  };

  const suggestions = taskCategory === "academic" ? ACADEMIC_SUGGESTIONS : DISCIPLINE_SUGGESTIONS;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-foreground mb-6">Schedule Setup</h1>

      <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
        {DAYS_OF_WEEK.map((day) => {
          const isSelected = selectedDay === day;
          const taskCount = state.schedule[day].tasks.length;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors flex-shrink-0 ${
                isSelected
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {DAY_LABELS[day].slice(0, 3)}
              {taskCount > 0 && (
                <span className={`ml-1.5 text-xs ${isSelected ? "opacity-70" : ""}`}>
                  ({taskCount})
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-border rounded-lg">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-medium text-foreground">{DAY_LABELS[selectedDay]}</h2>
          {!showAddForm && (
            <Button size="sm" variant="outline" onClick={() => setShowAddForm(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Add Task
            </Button>
          )}
        </div>

        {showAddForm && (
          <div className="p-4 border-b border-border bg-muted/30">
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => setTaskCategory("academic")}
                className={`px-3 py-1.5 text-sm rounded-md ${
                  taskCategory === "academic"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                Academic
              </button>
              <button
                onClick={() => setTaskCategory("discipline")}
                className={`px-3 py-1.5 text-sm rounded-md ${
                  taskCategory === "discipline"
                    ? "bg-green-100 text-green-700"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                Discipline
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSuggestionClick(s)}
                  className="px-2 py-1 text-xs bg-white border border-border rounded hover:bg-muted transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <Input
                placeholder="Task name"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="flex-1"
              />
              <Input
                type="number"
                placeholder="Minutes"
                value={taskDuration}
                onChange={(e) => setTaskDuration(e.target.value)}
                className="w-24"
              />
              <Button onClick={handleAddTask} disabled={!taskName.trim() || !taskDuration}>
                Add
              </Button>
              <Button variant="ghost" onClick={() => setShowAddForm(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {tasks.length === 0 && !showAddForm ? (
          <div className="p-8 text-center text-muted-foreground">
            <p>No tasks scheduled for {DAY_LABELS[selectedDay]}.</p>
            <p className="text-sm mt-1">Click "Add Task" to create your schedule.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {academicTasks.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-blue-600 mb-3">Academic</h3>
                <div className="space-y-2">
                  {academicTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      isEditing={editingTask === task.id}
                      editName={editName}
                      editDuration={editDuration}
                      onEditNameChange={setEditName}
                      onEditDurationChange={setEditDuration}
                      onStartEdit={() => handleStartEdit(task)}
                      onSaveEdit={() => handleSaveEdit(task.id)}
                      onCancelEdit={() => setEditingTask(null)}
                      onDelete={() => deleteTask(selectedDay, task.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {disciplineTasks.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-green-600 mb-3">Discipline</h3>
                <div className="space-y-2">
                  {disciplineTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      isEditing={editingTask === task.id}
                      editName={editName}
                      editDuration={editDuration}
                      onEditNameChange={setEditName}
                      onEditDurationChange={setEditDuration}
                      onStartEdit={() => handleStartEdit(task)}
                      onSaveEdit={() => handleSaveEdit(task.id)}
                      onCancelEdit={() => setEditingTask(null)}
                      onDelete={() => deleteTask(selectedDay, task.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface TaskRowProps {
  task: Task;
  isEditing: boolean;
  editName: string;
  editDuration: string;
  onEditNameChange: (value: string) => void;
  onEditDurationChange: (value: string) => void;
  onStartEdit: () => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
  onDelete: () => void;
}

function TaskRow({
  task,
  isEditing,
  editName,
  editDuration,
  onEditNameChange,
  onEditDurationChange,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
}: TaskRowProps) {
  if (isEditing) {
    return (
      <div className="flex items-center gap-2 py-1">
        <Input
          value={editName}
          onChange={(e) => onEditNameChange(e.target.value)}
          className="flex-1"
        />
        <Input
          type="number"
          value={editDuration}
          onChange={(e) => onEditDurationChange(e.target.value)}
          className="w-20"
        />
        <button
          onClick={onSaveEdit}
          className="p-1.5 text-green-600 hover:bg-green-50 rounded"
        >
          <Check className="w-4 h-4" />
        </button>
        <button
          onClick={onCancelEdit}
          className="p-1.5 text-muted-foreground hover:bg-muted rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-1 group">
      <span>{task.name}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{task.duration} min</span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          <button
            onClick={onStartEdit}
            className="p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="p-1 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
