import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calendar as CalIcon, ClipboardList, Clock, GraduationCap, Pencil, Plus, Timer } from "lucide-react";
import { Shell } from "@/components/Shell";
import { WeatherWidget } from "@/components/WeatherWidget";
import { WaveShader } from "@/components/WaveShader";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { CoursePill } from "@/components/CoursePill";
import { ClassForm } from "@/components/ClassForm";
import { PostponePopover } from "@/components/PostponePopover";
import { WEEK_DAYS, DAY_LABELS, classesOn, isSchoolDay, setState, useStore, ymd, type WeekDay } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/")({ component: Home });

function stagger(i: number) {
  return { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, delay: 0.04 * i, ease: [0.2, 0.8, 0.2, 1] as const } };
}

function useTicker(active: boolean) {
  const [, force] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => force((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
}

function fmtHMS(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${h}:${m}:${sec}`;
}

function Home() {
  const today = new Date();
  const todayStr = ymd(today);
  const tasksTodo = useStore((s) => s.tasks.filter((t) => t.status !== "done").length);
  const attendance = useStore((s) => s.attendance);
  const timer = useStore((s) => s.timer);

  const attendancePct = useMemo(() => {
    const entries = Object.entries(attendance);
    const marked = entries.length;
    if (!marked) return 97;
    const present = entries.filter(([, v]) => v === "present").length;
    return Math.round((present / marked) * 100);
  }, [attendance]);

  const todayClasses = classesOn(today);
  const classesTodayCount = todayClasses.length;
  const nextClass = todayClasses.find((c) => c.start >= today.toTimeString().slice(0, 5)) ?? todayClasses[0];

  const [openAdd, setOpenAdd] = useState(false);
  const [openAttendance, setOpenAttendance] = useState(false);
  const [openTimer, setOpenTimer] = useState(false);
  const [openTasks, setOpenTasks] = useState(false);
  const [openTodayList, setOpenTodayList] = useState(false);
  const navigate = useNavigate();

  // running timer
  useTicker(timer.startedAt !== null && !timer.paused);
  const remaining = timer.startedAt && !timer.paused
    ? Math.max(0, timer.remainingMs - (Date.now() - timer.startedAt))
    : timer.remainingMs;

  return (
    <Shell theme="light">
      <div className="mx-auto max-w-6xl px-5 pt-6 md:px-10 md:pt-10">
        <header className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
          <h1 className="font-display text-6xl font-extrabold leading-none tracking-tight md:text-7xl">Home</h1>
          <WeatherWidget />
        </header>

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Dashboard</h2>
          <Link to="/classes" className="text-sm text-muted-foreground hover:underline">Edit</Link>
        </div>

        {/* Stat grid */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <motion.button {...stagger(0)} onClick={() => setOpenTasks(true)} className="group relative overflow-hidden rounded-3xl bg-featured p-5 text-left text-featured-foreground transition active:scale-[0.98]">
            <div className="mb-6 flex items-start gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/95 text-featured"><Pencil className="h-5 w-5" strokeWidth={1.75} /></div>
              <div className="text-sm leading-tight">Assignment<br/>to do</div>
            </div>
            <div className="font-display text-5xl font-extrabold"><AnimatedNumber value={tasksTodo} /></div>
          </motion.button>

          <motion.button {...stagger(1)} onClick={() => setOpenAttendance(true)} className="rounded-3xl bg-neutral-card p-5 text-left transition active:scale-[0.98]">
            <div className="mb-6 flex items-start gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white"><CalIcon className="h-5 w-5" strokeWidth={1.75} /></div>
              <div className="text-sm leading-tight">Attendance<br/>score</div>
            </div>
            <div className="font-display text-5xl font-extrabold"><AnimatedNumber value={attendancePct} />%</div>
          </motion.button>

          <motion.button {...stagger(2)} onClick={() => setOpenTimer(true)} className="rounded-3xl bg-featured p-5 text-left text-featured-foreground transition active:scale-[0.98]">
            <div className="mb-6 flex items-start gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white/95 text-featured"><Timer className="h-5 w-5" strokeWidth={1.75} /></div>
              <div className="text-sm leading-tight">Timer</div>
            </div>
            <div className="font-display text-3xl font-extrabold tabular-nums md:text-4xl">{fmtHMS(remaining)}</div>
            <div className="mt-1 text-xs text-white/70">{timer.label}</div>
          </motion.button>

          <motion.button {...stagger(3)} onClick={() => setOpenTodayList(true)} className="rounded-3xl bg-neutral-card p-5 text-left transition active:scale-[0.98]">
            <div className="mb-6 flex items-start gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white"><ClipboardList className="h-5 w-5" strokeWidth={1.75} /></div>
              <div className="text-sm leading-tight">Classes<br/>today</div>
            </div>
            <div className="font-display text-5xl font-extrabold"><AnimatedNumber value={classesTodayCount} /></div>
          </motion.button>
        </div>

        {/* Next class */}
        {nextClass && (
          <motion.div {...stagger(4)} className="relative mt-4 overflow-hidden rounded-3xl bg-neutral-card p-5">
            <WaveShader />
            <div className="relative">
              <div className="mb-6 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white"><Clock className="h-5 w-5" strokeWidth={1.75} /></div>
                  <div className="text-sm leading-tight">Next class<br/>today</div>
                </div>
                <div className="text-right text-sm leading-tight">
                  <div>{nextClass.start}</div>
                  <div>{nextClass.end}</div>
                </div>
              </div>
              <div className="flex items-end justify-between gap-4">
                <button onClick={() => navigate({ to: "/classes/$id", params: { id: nextClass.entry.id } })} className="text-left">
                  <div className="font-display text-5xl font-extrabold tracking-tight">{nextClass.entry.name}</div>
                </button>
                <div className="flex items-center gap-3 text-right text-sm">
                  <div>
                    <div>{nextClass.entry.room || (nextClass.entry.online ? "Online" : "—")}</div>
                    <div className="text-muted-foreground">{nextClass.entry.online ? "online" : "classroom"}</div>
                  </div>
                  <div className="text-foreground"><PostponePopover classId={nextClass.entry.id} originalDate={todayStr} defaultStart={nextClass.start} defaultEnd={nextClass.end} /></div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Weekly schedule */}
        <h2 className="mt-8 mb-3 font-display text-xl font-bold">This week</h2>
        <WeekSchedule />

        <div className="h-10" />
      </div>

      {/* Floating quick-add */}
      <button
        onClick={() => setOpenAdd(true)}
        aria-label="Add class"
        className="fixed bottom-24 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-foreground text-background shadow-xl transition active:scale-90 md:bottom-8 md:right-8"
      >
        <Plus className="h-6 w-6" />
      </button>

      <ClassForm open={openAdd} onOpenChange={setOpenAdd} />
      <AttendanceModal open={openAttendance} onOpenChange={setOpenAttendance} />
      <TimerModal open={openTimer} onOpenChange={setOpenTimer} />
      <TasksModal open={openTasks} onOpenChange={setOpenTasks} />
      <TodayClassesModal open={openTodayList} onOpenChange={setOpenTodayList} />
    </Shell>
  );
}

function WeekSchedule() {
  // build Sun..Thu of current week
  const today = new Date();
  const dow = today.getDay(); // 0..6, sunday=0
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - dow);
  const days: { date: Date; wd: WeekDay; label: string; num: number }[] = WEEK_DAYS.map((wd, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return { date: d, wd, label: DAY_LABELS[wd], num: d.getDate() };
  });
  const navigate = useNavigate();
  const [editing, setEditing] = useState<string | null>(null);
  const classes = useStore((s) => s.classes);
  const editingEntry = classes.find((c) => c.id === editing) ?? null;

  return (
    <div className="space-y-3">
      {days.map((d, i) => {
        const items = classesOn(d.date);
        if (!items.length) return null;
        return (
          <motion.div key={d.wd} {...stagger(i)} className="flex items-stretch gap-3 overflow-hidden rounded-3xl bg-featured p-4 text-featured-foreground md:gap-5 md:p-5">
            <div className="flex w-16 shrink-0 flex-col items-center justify-center leading-none">
              <div className="font-display text-4xl font-extrabold">{d.num}</div>
              <div className="mt-1 text-xs text-white/70">{d.label}</div>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              {items.map((it, idx) => (
                <div key={idx} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <button onClick={() => setEditing(it.entry.id)} className={`transition active:scale-95 ${it.postponed ? "opacity-50" : ""}`}>
                    <CoursePill code={it.entry.code} />
                  </button>
                  <button onClick={() => navigate({ to: "/classes/$id", params: { id: it.entry.id } })} className="min-w-0 text-left">
                    <div className="truncate text-sm"><span className="font-semibold">{it.start}</span> {it.entry.name.toUpperCase()}</div>
                    <div className="truncate text-[11px] uppercase tracking-wide text-white/60">{it.entry.online ? "online" : it.entry.room || "classroom"}</div>
                  </button>
                  <PostponePopover classId={it.entry.id} originalDate={ymd(d.date)} defaultStart={it.start} defaultEnd={it.end} />
                </div>
              ))}
            </div>
          </motion.div>
        );
      })}
      {editingEntry && <ClassForm open={!!editing} onOpenChange={(v) => !v && setEditing(null)} initial={editingEntry} />}
    </div>
  );
}

/* ---------- Modals ---------- */

function AttendanceModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const attendance = useStore((s) => s.attendance);
  const [cursor, setCursor] = useState(new Date());
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const grid: (Date | null)[] = [];
  for (let i = 0; i < first.getDay(); i++) grid.push(null);
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) grid.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));

  const cycle = (date: Date) => {
    const key = ymd(date);
    setState((s) => {
      const cur = s.attendance[key];
      const next: typeof s.attendance = { ...s.attendance };
      if (!cur) next[key] = "present";
      else if (cur === "present") next[key] = "absent";
      else delete next[key];
      return { ...s, attendance: next };
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Attendance</DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-between text-sm">
          <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="rounded-full px-3 py-1 hover:bg-muted">‹</button>
          <div className="font-semibold">{cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</div>
          <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="rounded-full px-3 py-1 hover:bg-muted">›</button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground">
          {["S","M","T","W","T","F","S"].map((d, i) => <div key={i}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map((d, i) => {
            if (!d) return <div key={i} />;
            const key = ymd(d);
            const status = attendance[key];
            const school = isSchoolDay(d);
            return (
              <button
                key={i}
                disabled={!school}
                onClick={() => cycle(d)}
                className={`aspect-square rounded-xl text-xs font-semibold transition active:scale-90 ${!school ? "text-muted-foreground/40" : status === "present" ? "bg-tag-green text-white" : status === "absent" ? "bg-tag-pink text-white" : "bg-muted text-foreground"}`}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Tap a day to cycle Present → Absent → Unmarked. School week is Sun–Thu.</p>
      </DialogContent>
    </Dialog>
  );
}

function TimerModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const timer = useStore((s) => s.timer);
  const [minutes, setMinutes] = useState(Math.round(timer.durationMs / 60000));
  const [label, setLabel] = useState(timer.label);
  const running = timer.startedAt !== null && !timer.paused;

  const start = () => {
    setState((s) => ({ ...s, timer: { ...s.timer, label, durationMs: minutes * 60000, remainingMs: minutes * 60000, startedAt: Date.now(), paused: false } }));
    onOpenChange(false);
  };
  const pause = () => setState((s) => {
    const rem = s.timer.startedAt ? Math.max(0, s.timer.remainingMs - (Date.now() - s.timer.startedAt)) : s.timer.remainingMs;
    return { ...s, timer: { ...s.timer, remainingMs: rem, startedAt: null, paused: true } };
  });
  const reset = () => setState((s) => ({ ...s, timer: { ...s.timer, remainingMs: s.timer.durationMs, startedAt: null, paused: false } }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">Timer</DialogTitle></DialogHeader>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-muted-foreground">Label</span>
          <input value={label} onChange={(e) => setLabel(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-muted-foreground">Duration (minutes)</span>
          <input type="number" min={1} value={minutes} onChange={(e) => setMinutes(Number(e.target.value) || 1)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
        </label>
        <div className="flex gap-2 pt-2">
          <button onClick={start} className="flex-1 rounded-full bg-foreground py-3 font-semibold text-background active:scale-95">Start</button>
          {running && <button onClick={pause} className="rounded-full bg-muted px-4 py-3 text-sm active:scale-95">Pause</button>}
          <button onClick={reset} className="rounded-full bg-muted px-4 py-3 text-sm active:scale-95">Reset</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TasksModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const tasks = useStore((s) => s.tasks);
  const [filter, setFilter] = useState<"todo" | "in_progress" | "done">("todo");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">Assignments</DialogTitle></DialogHeader>
        <div className="flex gap-2">
          {(["todo","in_progress","done"] as const).map((k) => (
            <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === k ? "bg-foreground text-background" : "bg-muted"}`}>
              {k === "todo" ? "To do" : k === "in_progress" ? "In progress" : "Completed"}
            </button>
          ))}
        </div>
        <ul className="mt-3 space-y-2">
          {tasks.filter((t) => t.status === filter).map((t) => (
            <li key={t.id} className="flex items-center justify-between rounded-2xl bg-muted px-3 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <CoursePill code={t.courseCode} />
                <span className="truncate text-sm">{t.title}</span>
              </div>
              <select value={t.status} onChange={(e) => setState((s) => ({ ...s, tasks: s.tasks.map((x) => x.id === t.id ? { ...x, status: e.target.value as typeof x.status } : x) }))} className="rounded-full bg-background px-2 py-1 text-xs">
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </li>
          ))}
          {tasks.filter((t) => t.status === filter).length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Nothing here.</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function TodayClassesModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const navigate = useNavigate();
  const items = classesOn(new Date());
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">Today's classes</DialogTitle></DialogHeader>
        <ul className="space-y-2">
          {items.map((it, i) => (
            <li key={i}>
              <button onClick={() => { onOpenChange(false); navigate({ to: "/classes/$id", params: { id: it.entry.id } }); }} className="flex w-full items-center justify-between rounded-2xl bg-muted px-3 py-3 text-left transition active:scale-[0.98]">
                <div className="flex items-center gap-2 min-w-0">
                  <CoursePill code={it.entry.code} />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{it.entry.name}</div>
                    <div className="text-xs text-muted-foreground">{it.start}–{it.end} · {it.entry.room || "Online"}</div>
                  </div>
                </div>
              </button>
            </li>
          ))}
          {items.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No classes today.</li>}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
