import { useState, useEffect } from "react";
import { setState, uid, useStore, type Task } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";

interface AssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assignmentId?: string | null;
  defaultCourseCode?: string;
}

export function AssignmentDialog({
  open,
  onOpenChange,
  assignmentId,
  defaultCourseCode,
}: AssignmentDialogProps) {
  const courses = useStore((s) => s.courses);
  const tasks = useStore((s) => s.tasks);
  
  const existingTask = assignmentId ? tasks.find((t) => t.id === assignmentId) : null;

  const [title, setTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [status, setStatus] = useState<"todo" | "in_progress" | "done">("todo");
  const [due, setDue] = useState("");

  useEffect(() => {
    if (open) {
      if (existingTask) {
        setTitle(existingTask.title);
        setCourseCode(existingTask.courseCode);
        setStatus(existingTask.status);
        setDue(existingTask.due ?? "");
      } else {
        setTitle("");
        setCourseCode(defaultCourseCode ?? (courses[0]?.code ?? ""));
        setStatus("todo");
        setDue("");
      }
    }
  }, [open, existingTask, defaultCourseCode, courses]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseCode) return;

    if (existingTask) {
      setState((s) => ({
        ...s,
        tasks: s.tasks.map((t) =>
          t.id === existingTask.id
            ? { ...t, title: title.trim(), courseCode, status, due: due || undefined }
            : t
        ),
      }));
    } else {
      const newTask: Task = {
        id: uid(),
        courseCode,
        title: title.trim(),
        status,
        due: due || undefined,
      };
      setState((s) => ({
        ...s,
        tasks: [...s.tasks, newTask],
      }));
    }
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (!existingTask) return;
    if (confirm("Are you sure you want to delete this assignment?")) {
      setState((s) => ({
        ...s,
        tasks: s.tasks.filter((t) => t.id !== existingTask.id),
      }));
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-bold">
            {existingTask ? "Edit Assignment" : "Add Assignment"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Subject</label>
            <select
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              required
            >
              <option value="" disabled>Select a subject</option>
              {courses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Assignment Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Geometry Problem Set 4"
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/20"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Status</label>
            <div className="grid grid-cols-3 gap-2">
              {(["todo", "in_progress", "done"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`rounded-full py-2.5 text-xs font-bold transition-all border cursor-pointer ${
                    status === s
                      ? "bg-foreground text-background border-foreground shadow-sm"
                      : "bg-muted text-muted-foreground border-transparent hover:bg-muted/80"
                  }`}
                >
                  {s === "todo" ? "To Do" : s === "in_progress" ? "In Progress" : "Completed"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1">Due Date (Optional)</label>
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex gap-2 pt-4">
            {existingTask && (
              <button
                type="button"
                onClick={handleDelete}
                className="grid h-12 w-12 place-items-center rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 transition active:scale-95 cursor-pointer"
                title="Delete assignment"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
            <button
              type="submit"
              className="flex-1 h-12 rounded-full bg-foreground text-background font-semibold transition hover:bg-foreground/90 active:scale-[0.98] cursor-pointer"
            >
              {existingTask ? "Save Changes" : "Create Assignment"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
