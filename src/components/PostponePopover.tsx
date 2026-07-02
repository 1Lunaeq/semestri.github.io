import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Clock, RotateCcw } from "lucide-react";
import { setState, useStore } from "@/lib/store";

export function PostponePopover({
  classId,
  originalDate,
  defaultStart,
  defaultEnd,
}: {
  classId: string;
  originalDate: string;
  defaultStart: string;
  defaultEnd: string;
}) {
  const existing = useStore((s) => s.postpones.find((p) => p.classId === classId && p.originalDate === originalDate));
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(existing?.newDate ?? originalDate);
  const [start, setStart] = useState(existing?.newStart ?? defaultStart);
  const [end, setEnd] = useState(existing?.newEnd ?? defaultEnd);

  const save = () => {
    setState((s) => ({
      ...s,
      postpones: [
        ...s.postpones.filter((p) => !(p.classId === classId && p.originalDate === originalDate)),
        { classId, originalDate, newDate: date, newStart: start, newEnd: end },
      ],
    }));
    setOpen(false);
  };
  const revert = () => {
    setState((s) => ({
      ...s,
      postpones: s.postpones.filter((p) => !(p.classId === classId && p.originalDate === originalDate)),
    }));
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild onClick={(e) => e.stopPropagation()}>
        <button
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/15 text-current transition hover:bg-white/25 active:scale-90"
          aria-label="Postpone"
        >
          <Clock className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        onClick={(e) => e.stopPropagation()}
        className="w-72 rounded-3xl border-border/40 p-4"
        align="end"
      >
        <div className="mb-3 text-sm font-semibold">Postpone this class</div>
        <div className="space-y-2 text-sm">
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">New date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2" />
          </label>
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
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          {existing ? (
            <button onClick={revert} className="flex items-center gap-1 rounded-full px-3 py-2 text-xs text-muted-foreground hover:bg-muted">
              <RotateCcw className="h-3.5 w-3.5" /> Revert
            </button>
          ) : <span />}
          <button onClick={save} className="rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background active:scale-95">
            Save
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}