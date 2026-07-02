import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Pencil, Search, ChevronRight, ChevronDown, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Shell } from "@/components/Shell";
import { setState, uid, useStore, type Course } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AssignmentDialog } from "@/components/AssignmentDialog";
import { CoursePill } from "@/components/CoursePill";

const SWATCHES = ["purple", "blue", "orange", "green", "pink", "yellow"];

export const Route = createFileRoute("/classes")({
  component: ClassesLayout,
  head: () => ({ meta: [{ title: "Classes — Semestri" }, { name: "description", content: "Your subjects, assignments, and averages." }] }),
});

function ClassesLayout() {
  const matchRoute = useMatchRoute();
  const isDetail = matchRoute({ to: "/classes/$id" });
  if (isDetail) return <Outlet />;
  return <ClassesIndex />;
}

function ClassesIndex() {
  const tasks = useStore((s) => s.tasks);
  const courses = useStore((s) => s.courses);
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "code">("name");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<"all" | "todo" | "in_progress" | "done">("all");

  const withTasks = useMemo(() => {
    const map = new Map<string, number>();
    tasks.filter((t) => t.status !== "done").forEach((t) => map.set(t.courseCode, (map.get(t.courseCode) ?? 0) + 1));
    return Array.from(map.entries()).map(([code, count]) => ({
      code, count, course: courses.find((c) => c.code === code),
    })).filter((x) => x.course);
  }, [tasks, courses]);

  const filtered = useMemo(() => {
    const list = courses.filter((c) => (c.name + c.code).toLowerCase().includes(q.toLowerCase()));
    return [...list].sort((a, b) => sortBy === "name" ? a.name.localeCompare(b.name) : a.code.localeCompare(b.code));
  }, [courses, q, sortBy]);

  const openAdd = () => { setEditing(null); setEditorOpen(true); };
  const openEdit = (c: Course) => { setEditing(c); setEditorOpen(true); };
  const deleteCourse = (code: string) => {
    if (!confirm("Delete this subject and all its lessons?")) return;
    setState((s) => ({
      ...s,
      courses: s.courses.filter((c) => c.code !== code),
      classes: s.classes.filter((c) => c.code !== code),
      lessons: s.lessons.filter((l) => l.courseCode !== code),
      tasks: s.tasks.filter((t) => t.courseCode !== code),
      notes: s.notes.filter((n) => n.courseCode !== code),
    }));
  };

  return (
    <Shell theme="light">
      <div className="mx-auto max-w-6xl px-5 pt-6 md:px-10 md:pt-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h1 className="font-display text-6xl font-extrabold tracking-tight md:text-7xl">Classes</h1>
          <button onClick={openAdd} className="flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-semibold text-background transition active:scale-95">
            <Plus className="h-4 w-4" /> Add subject
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold leading-none">Assignment to do</h2>
            <button
              onClick={() => {
                setSelectedAssignmentId(null);
                setAssignmentDialogOpen(true);
              }}
              className="grid h-5 w-5 place-items-center rounded-full bg-foreground text-background transition hover:bg-foreground/90 active:scale-95 cursor-pointer -translate-y-[1px]"
              title="Add assignment"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <button onClick={() => setHistoryOpen(true)} className="text-sm text-muted-foreground hover:underline cursor-pointer">
            See history
          </button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {withTasks.map((x, i) => (
            <motion.div key={x.code} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to="/classes/$id" params={{ id: x.code }} className="block rounded-3xl bg-featured p-5 text-featured-foreground transition active:scale-[0.98]">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-featured"><Pencil className="h-5 w-5" strokeWidth={1.75} /></div>
                  <div className="text-sm leading-tight">There are<br/>tasks to do</div>
                </div>
                <div className="mt-6 flex items-end justify-between">
                  <div className="font-display text-5xl font-extrabold">{x.course!.name}</div>
                  <ChevronRight className="h-6 w-6" />
                </div>
              </Link>
            </motion.div>
          ))}
          {withTasks.length === 0 && (
            <div className="col-span-full rounded-3xl bg-neutral-card p-6 text-center text-sm text-muted-foreground">All caught up.</div>
          )}
        </div>

        <div className="mt-8 mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">All</h2>
          <button onClick={() => setSortBy((s) => s === "name" ? "code" : "name")} className="flex items-center gap-1 text-sm text-muted-foreground hover:underline">
            Sort by <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <label className="mb-4 flex items-center gap-2 rounded-full bg-muted px-5 py-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          <Search className="h-4 w-4 text-muted-foreground" />
        </label>

        <div className="space-y-3">
          {filtered.map((c, i) => (
            <motion.div key={c.code} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <div className="flex items-center gap-2 rounded-3xl bg-neutral-card p-5 transition">
                <Link to="/classes/$id" params={{ id: c.code }} className="flex min-w-0 flex-1 items-center justify-between active:scale-[0.99]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`h-2 w-2 rounded-full bg-tag-${c.color}`} />
                      <span className="text-muted-foreground">{c.code}</span>
                    </div>
                    <div className="mt-2 font-display text-4xl font-extrabold tracking-tight">{c.name}</div>
                  </div>
                  <ChevronRight className="h-6 w-6" />
                </Link>
                <button onClick={() => openEdit(c)} aria-label="Edit subject" className="grid h-10 w-10 place-items-center rounded-full bg-white transition active:scale-90"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => deleteCourse(c.code)} aria-label="Delete subject" className="grid h-10 w-10 place-items-center rounded-full bg-white transition active:scale-90"><Trash2 className="h-4 w-4" /></button>
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="rounded-3xl bg-neutral-card p-6 text-center text-sm text-muted-foreground">No subjects yet. Tap "Add subject" to create one.</div>
          )}
        </div>
        <div className="h-16" />
        <SubjectEditor open={editorOpen} onOpenChange={setEditorOpen} initial={editing} />

        <AssignmentDialog
          open={assignmentDialogOpen}
          onOpenChange={setAssignmentDialogOpen}
          assignmentId={selectedAssignmentId}
        />

        <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
          <DialogContent className="max-w-md rounded-3xl p-6">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl font-bold">All Assignments</DialogTitle>
            </DialogHeader>
            <div className="flex gap-2 my-3">
              {(["all", "todo", "in_progress", "done"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setHistoryFilter(k)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    historyFilter === k
                      ? "bg-foreground text-background"
                      : "bg-muted text-muted-foreground hover:bg-muted/85"
                  }`}
                >
                  {k === "all" ? "All" : k === "todo" ? "To do" : k === "in_progress" ? "In progress" : "Completed"}
                </button>
              ))}
            </div>
            <ul className="space-y-2 max-h-[300px] overflow-y-auto no-scrollbar pr-1">
              {tasks
                .filter((t) => historyFilter === "all" || t.status === historyFilter)
                .map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between rounded-2xl bg-muted p-3 hover:bg-muted/80 transition-colors"
                  >
                    <div 
                      onClick={() => {
                        setSelectedAssignmentId(t.id);
                        setAssignmentDialogOpen(true);
                      }}
                      className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
                    >
                      <CoursePill code={t.courseCode} />
                      <span className="truncate text-sm font-semibold hover:underline">{t.title}</span>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          tasks: s.tasks.map((x) =>
                            x.id === t.id ? { ...x, status: e.target.value as typeof x.status } : x
                          ),
                        }))
                      }
                      className="rounded-full bg-background px-2.5 py-1 text-xs font-medium border border-border/10 outline-none cursor-pointer"
                    >
                      <option value="todo">To do</option>
                      <option value="in_progress">In progress</option>
                      <option value="done">Completed</option>
                    </select>
                  </li>
                ))}
              {tasks.filter((t) => historyFilter === "all" || t.status === historyFilter).length === 0 && (
                <li className="py-8 text-center text-sm text-muted-foreground">No assignments found.</li>
              )}
            </ul>
          </DialogContent>
        </Dialog>
      </div>
    </Shell>
  );
}

function SubjectEditor({ open, onOpenChange, initial }: { open: boolean; onOpenChange: (v: boolean) => void; initial: Course | null }) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(initial?.color ?? "purple");

  // Reset form when reopened with different initial
  useEffect(() => {
    if (open) {
      setCode(initial?.code ?? "");
      setName(initial?.name ?? "");
      setColor(initial?.color ?? "purple");
    }
  }, [initial, open]);

  const submit = () => {
    const c = code.trim().toUpperCase();
    const n = name.trim();
    if (!c || !n) return;
    setState((s) => {
      if (initial) {
        return {
          ...s,
          courses: s.courses.map((x) => x.code === initial.code ? { code: c, name: n, color } : x),
          classes: s.classes.map((x) => x.code === initial.code ? { ...x, code: c, name: n } : x),
          lessons: s.lessons.map((x) => x.courseCode === initial.code ? { ...x, courseCode: c } : x),
          tasks: s.tasks.map((x) => x.courseCode === initial.code ? { ...x, courseCode: c } : x),
          notes: s.notes.map((x) => x.courseCode === initial.code ? { ...x, courseCode: c } : x),
        };
      }
      if (s.courses.some((x) => x.code === c)) return s;
      return { ...s, courses: [...s.courses, { code: c, name: n, color }] };
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{initial ? "Edit subject" : "Add subject"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Code</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. ALG101" className="w-full rounded-xl border border-border bg-background px-3 py-2 uppercase" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Algebra" className="w-full rounded-xl border border-border bg-background px-3 py-2" />
          </label>
          <div>
            <div className="mb-2 text-xs text-muted-foreground">Color</div>
            <div className="flex gap-2">
              {SWATCHES.map((k) => (
                <button key={k} aria-label={k} onClick={() => setColor(k)} className={`h-8 w-8 rounded-full bg-tag-${k} ring-offset-2 ring-offset-background transition ${color === k ? "ring-2 ring-foreground" : ""}`} />
              ))}
            </div>
          </div>
          <button onClick={submit} className="w-full rounded-full bg-foreground py-3 font-semibold text-background transition active:scale-[0.98]">
            {initial ? "Save changes" : "Add subject"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
