import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Shell } from "@/components/Shell";
import { CoursePill } from "@/components/CoursePill";
import { PostponePopover } from "@/components/PostponePopover";
import { ClassForm } from "@/components/ClassForm";
import { classesOn, isSchoolDay, setState, useStore, ymd } from "@/lib/store";

export const Route = createFileRoute("/calendar")({
  component: CalendarPage,
  head: () => ({ meta: [{ title: "Calendar — Semestri" }] }),
});

function CalendarPage() {
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState<Date>(new Date());
  const [addOpen, setAddOpen] = useState(false);
  const attendance = useStore((s) => s.attendance);

  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const grid: (Date | null)[] = [];
  for (let i = 0; i < first.getDay(); i++) grid.push(null);
  const dim = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= dim; d++) grid.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));

  const dayClasses = classesOn(selected);
  const selKey = ymd(selected);
  const selStatus = attendance[selKey];

  return (
    <Shell theme="light">
      <div className="mx-auto max-w-5xl px-5 pt-6 md:px-10 md:pt-10">
        <h1 className="mb-6 font-display text-6xl font-extrabold tracking-tight md:text-7xl">Calendar</h1>

        <div className="rounded-3xl bg-neutral-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white active:scale-90">‹</button>
            <div className="font-display text-xl font-bold">{cursor.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</div>
            <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="grid h-9 w-9 place-items-center rounded-full bg-white active:scale-90">›</button>
          </div>
          <div className="grid grid-cols-7 gap-2 text-center text-xs text-muted-foreground">
            {["S","M","T","W","T","F","S"].map((d, i) => <div key={i}>{d}</div>)}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-2">
            {grid.map((d, i) => {
              if (!d) return <div key={i} />;
              const key = ymd(d);
              const school = isSchoolDay(d);
              const isSel = ymd(selected) === key;
              const status = attendance[key];
              const hasClass = classesOn(d).length > 0;
              return (
                <button
                  key={i}
                  disabled={!school}
                  onClick={() => setSelected(d)}
                  className={`aspect-square rounded-2xl text-sm font-semibold transition active:scale-90 ${!school ? "text-muted-foreground/40" : isSel ? "bg-foreground text-background" : status === "present" ? "bg-tag-green/25" : status === "absent" ? "bg-tag-pink/25" : "bg-white"}`}
                >
                  <div>{d.getDate()}</div>
                  {hasClass && school && <div className={`mx-auto mt-0.5 h-1 w-1 rounded-full ${isSel ? "bg-background" : "bg-foreground"}`} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">{selected.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>
            <div className="flex gap-2 text-xs">
              {(["present","absent"] as const).map((k) => (
                <button key={k} onClick={() => setState((s) => ({ ...s, attendance: { ...s.attendance, [selKey]: k } }))} className={`rounded-full px-3 py-1.5 font-semibold ${selStatus === k ? (k === "present" ? "bg-tag-green text-white" : "bg-tag-pink text-white") : "bg-muted"}`}>
                  {k === "present" ? "Present" : "Absent"}
                </button>
              ))}
              {selStatus && <button onClick={() => setState((s) => { const a = { ...s.attendance }; delete a[selKey]; return { ...s, attendance: a }; })} className="rounded-full bg-muted px-3 py-1.5">Clear</button>}
            </div>
          </div>
          {isSchoolDay(selected) && (
            <button onClick={() => setAddOpen(true)} className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-foreground/20 py-4 text-sm font-semibold text-foreground/70 transition hover:bg-white active:scale-[0.99]">
              <Plus className="h-4 w-4" /> Add class on {selected.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
            </button>
          )}
          <div className="space-y-2">
            {dayClasses.map((it, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className={`grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-2xl bg-neutral-card p-4 ${it.postponed ? "opacity-50" : ""}`}>
                <CoursePill code={it.entry.code} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{it.entry.name}</div>
                  <div className="text-xs text-muted-foreground">{it.entry.room || (it.entry.online ? "Online" : "—")}</div>
                </div>
                <div className="text-right text-xs"><div>{it.start}</div><div className="text-muted-foreground">{it.end}</div></div>
                <PostponePopover classId={it.entry.id} originalDate={selKey} defaultStart={it.start} defaultEnd={it.end} />
              </motion.div>
            ))}
            {!isSchoolDay(selected) && <div className="rounded-2xl bg-neutral-card p-6 text-center text-sm text-muted-foreground">Off-day (Fri/Sat).</div>}
            {isSchoolDay(selected) && dayClasses.length === 0 && <div className="rounded-2xl bg-neutral-card p-6 text-center text-sm text-muted-foreground">No classes scheduled.</div>}
          </div>
        </div>
        <div className="h-16" />
        <ClassForm open={addOpen} onOpenChange={setAddOpen} defaultDate={selKey} defaultRepeat={false} />
      </div>
    </Shell>
  );
}
