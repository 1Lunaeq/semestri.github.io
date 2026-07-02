import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { Shell } from "@/components/Shell";

export const Route = createFileRoute("/notifications")({
  component: Notifs,
  head: () => ({ meta: [{ title: "Notifications — Semestri" }] }),
});

const ITEMS = [
  { title: "Biology at 13:25", body: "Room 204 · starts in 30 min", time: "now" },
  { title: "Assignment due", body: "Geometry — Problem set 4", time: "2h" },
  { title: "Attendance updated", body: "You marked today Present", time: "yesterday" },
];

function Notifs() {
  return (
    <Shell theme="light">
      <div className="mx-auto max-w-3xl px-5 pt-6 md:px-10 md:pt-10">
        <h1 className="mb-6 font-display text-6xl font-extrabold tracking-tight md:text-7xl">Alerts</h1>
        <ul className="space-y-2">
          {ITEMS.map((n, i) => (
            <li key={i} className="flex items-start gap-3 rounded-3xl bg-neutral-card p-4">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white"><Bell className="h-5 w-5" strokeWidth={1.75} /></div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{n.title}</div>
                <div className="text-sm text-muted-foreground">{n.body}</div>
              </div>
              <div className="text-xs text-muted-foreground">{n.time}</div>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
