import { useMemo, useState } from "react";
import { WEEK_DAYS, DAY_LABELS, setState, uid, useStore, type ClassEntry, type WeekDay } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const SWATCHES: { key: string; className: string }[] = [
  { key: "purple", className: "bg-tag-purple" },
  { key: "blue", className: "bg-tag-blue" },
  { key: "orange", className: "bg-tag-orange" },
  { key: "green", className: "bg-tag-green" },
  { key: "pink", className: "bg-tag-pink" },
  { key: "yellow", className: "bg-tag-yellow" },
];

export function ClassForm({
  open,
  onOpenChange,
  initial,
  defaultDate,
  defaultRepeat,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: ClassEntry | null;
  defaultDate?: string;
  defaultRepeat?: boolean;
}) {
  const courses = useStore((s) => s.courses);
  const [days, setDays] = useState<WeekDay[]>(initial?.days?.length ? initial.days : ["mon"]);
  const [start, setStart] = useState(initial?.start ?? "09:00");
  const [end, setEnd] = useState(initial?.end ?? "10:00");
  const [code, setCode] = useState(initial?.code ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(
    initial ? courses.find((c) => c.code === initial.code)?.color ?? "purple" : "purple",
  );
  const [room, setRoom] = useState(initial?.room ?? "");
  const [online, setOnline] = useState(initial?.online ?? false);
  const [repeat, setRepeat] = useState(initial?.repeat ?? defaultRepeat ?? true);
  const [singleDate, setSingleDate] = useState(initial?.singleDate ?? defaultDate ?? new Date().toISOString().slice(0, 10));

  const suggestions = useMemo(
    () => (code.trim() ? courses.filter((c) => c.code.toLowerCase().includes(code.toLowerCase())).slice(0, 5) : []),
    [code, courses],
  );

  const pickSuggestion = (c: { code: string; name: string; color: string }) => {
    setCode(c.code);
    setName(c.name);
    setColor(c.color);
  };

  const toggleDay = (d: WeekDay) =>
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const submit = () => {
    if (!code || !name) return;
    const entry: ClassEntry = {
      id: initial?.id ?? uid(),
      code: code.toUpperCase(),
      name,
      days: repeat ? days : [],
      start,
      end,
      room,
      online,
      repeat,
      singleDate: repeat ? undefined : singleDate,
    };
    setState((s) => {
      const existingCourse = s.courses.find((c) => c.code.toLowerCase() === entry.code.toLowerCase());
      const newCourses = existingCourse
        ? s.courses.map((c) => (c.code === existingCourse.code ? { ...c, name, color } : c))
        : [...s.courses, { code: entry.code, name, color }];
      const newClasses = initial ? s.classes.map((c) => (c.id === entry.id ? entry : c)) : [...s.classes, entry];
      return { ...s, courses: newCourses, classes: newClasses };
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">{initial ? "Edit class" : "Add class"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {repeat ? (
            <div>
              <div className="mb-2 text-xs text-muted-foreground">Day(s) of week</div>
              <div className="flex flex-wrap gap-2">
                {WEEK_DAYS.map((d) => (
                  <button
                    key={d}
                    onClick={() => toggleDay(d)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${days.includes(d) ? "bg-foreground text-background" : "bg-muted text-foreground"}`}
                  >
                    {DAY_LABELS[d]}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <label className="block">
              <span className="mb-1 block text-xs text-muted-foreground">Date</span>
              <input type="date" value={singleDate} onChange={(e) => setSingleDate(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
            </label>
          )}
          <div className="flex gap-2">
            <label className="flex-1">
              <span className="mb-1 block text-xs text-muted-foreground">Start</span>
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
            </label>
            <label className="flex-1">
              <span className="mb-1 block text-xs text-muted-foreground">End</span>
              <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
            </label>
          </div>
          <div className="relative">
            <label className="block">
              <span className="mb-1 block text-xs text-muted-foreground">Code</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. UXD101" className="w-full rounded-xl border border-border bg-background px-3 py-2" />
            </label>
            {suggestions.length > 0 && suggestions[0].code !== code && (
              <div className="absolute z-10 mt-1 w-full rounded-2xl border border-border bg-popover p-1 shadow-lg">
                {suggestions.map((s) => (
                  <button key={s.code} onClick={() => pickSuggestion(s)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-muted">
                    <span className={`h-3 w-3 rounded-full bg-tag-${s.color}`} />
                    <span className="font-semibold">{s.code}</span>
                    <span className="text-muted-foreground">{s.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
          </label>
          <div>
            <div className="mb-2 text-xs text-muted-foreground">Color</div>
            <div className="flex gap-2">
              {SWATCHES.map((s) => (
                <button key={s.key} aria-label={s.key} onClick={() => setColor(s.key)} className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-background transition ${s.className} ${color === s.key ? "ring-2 ring-foreground" : ""}`} />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <label className="flex-1">
              <span className="mb-1 block text-xs text-muted-foreground">Room</span>
              <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="204" className="w-full rounded-xl border border-border bg-background px-3 py-2" />
            </label>
            <label className="flex items-end gap-2 pb-2">
              <input type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} />
              <span className="text-xs">Online</span>
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} />
            Repeat weekly
          </label>
          <button onClick={submit} className="w-full rounded-full bg-foreground py-3 font-semibold text-background transition active:scale-[0.98]">
            {initial ? "Save changes" : "Add class"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}