import { useRef, useSyncExternalStore } from "react";

export type Course = {
  code: string;
  name: string;
  color: string; // token key: purple|blue|orange|green|pink|yellow
};

export type WeekDay = "sun" | "mon" | "tue" | "wed" | "thu";
export const WEEK_DAYS: WeekDay[] = ["sun", "mon", "tue", "wed", "thu"];
export const DAY_LABELS: Record<WeekDay, string> = {
  sun: "SUN", mon: "MON", tue: "TUE", wed: "WED", thu: "THU",
};

export type ClassEntry = {
  id: string;
  code: string;
  name: string;
  days: WeekDay[]; // for recurring
  start: string; // "13:25"
  end: string;   // "14:05"
  room: string;
  online: boolean;
  repeat: boolean;
  // if repeat=false, singleDate is set: yyyy-mm-dd
  singleDate?: string;
};

export type Postpone = {
  classId: string;
  originalDate: string; // yyyy-mm-dd
  newDate: string;
  newStart: string;
  newEnd: string;
};

export type Task = {
  id: string;
  courseCode: string;
  title: string;
  status: "todo" | "in_progress" | "done";
  due?: string;
};

export type Transaction = {
  id: string;
  name: string;
  category: string;
  amount: number; // negative expense, positive top-up
  date: string;
  icon?: string;
};

export type Note = {
  id: string;
  courseCode: string;
  filename: string;
  size: number;
  addedAt: string;
};

export type Lesson = {
  id: string;
  courseCode: string;
  title: string;
};

export type Attendance = Record<string, "present" | "absent">; // date -> status

type State = {
  courses: Course[];
  classes: ClassEntry[];
  postpones: Postpone[];
  tasks: Task[];
  transactions: Transaction[];
  balance: number;
  notes: Note[];
  lessons: Lesson[];
  attendance: Attendance;
  timer: { label: string; durationMs: number; startedAt: number | null; paused: boolean; remainingMs: number };
};

const KEY = "semestri:v3";

const seed = (): State => ({
  courses: [
    { code: "UXD101", name: "UX Design", color: "purple" },
    { code: "ECO201", name: "Eco-Design", color: "blue" },
    { code: "DRT101", name: "Droit", color: "orange" },
    { code: "SEM201", name: "Sémiologie", color: "green" },
    { code: "BIO110", name: "Biology", color: "pink" },
    { code: "MTH210", name: "Geometry", color: "blue" },
    { code: "CHM120", name: "Chemistry", color: "green" },
    { code: "ALG101", name: "Algebra", color: "orange" },
  ],
  classes: [],
  postpones: [],
  tasks: [],
  transactions: [],
  balance: 0,
  notes: [],
  lessons: [],
  attendance: {},
  timer: { label: "Focus session", durationMs: 90 * 60 * 1000, startedAt: null, paused: false, remainingMs: 90 * 60 * 1000 },
});

let state: State = seed();
let hydrated = false;
const listeners = new Set<() => void>();

const hydrate = () => {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch {}
};

const persist = () => {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
};

export const getState = () => {
  hydrate();
  return state;
};

export const setState = (updater: (s: State) => State) => {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore<T>(selector: (s: State) => T): T {
  const cache = useRef<{ state: State; value: T } | null>(null);
  const serverCache = useRef<{ state: State; value: T } | null>(null);
  const getSnapshot = () => {
    const s = getState();
    if (cache.current && cache.current.state === s) return cache.current.value;
    const value = selector(s);
    cache.current = { state: s, value };
    return value;
  };
  const getServerSnapshot = () => {
    if (serverCache.current && serverCache.current.state === state) return serverCache.current.value;
    const value = selector(state);
    serverCache.current = { state, value };
    return value;
  };
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const uid = () => Math.random().toString(36).slice(2, 10);

// Helpers
export const TAG_CLASSES: Record<string, string> = {
  purple: "bg-tag-purple text-white",
  blue: "bg-tag-blue text-white",
  orange: "bg-tag-orange text-white",
  green: "bg-tag-green text-white",
  pink: "bg-tag-pink text-white",
  yellow: "bg-tag-yellow text-black",
};

export const getCourse = (code: string): Course | undefined =>
  getState().courses.find((c) => c.code.toLowerCase() === code.toLowerCase());

export const dayIndex = (d: WeekDay): number =>
  ({ sun: 0, mon: 1, tue: 2, wed: 3, thu: 4 })[d];

export const isSchoolDay = (date: Date) => {
  const d = date.getDay(); // 0 sun .. 6 sat
  return d >= 0 && d <= 4;
};

export const ymd = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const weekdayFromDate = (d: Date): WeekDay | null => {
  const map: (WeekDay | null)[] = ["sun", "mon", "tue", "wed", "thu", null, null];
  return map[d.getDay()];
};

export function classesOn(date: Date): { entry: ClassEntry; start: string; end: string; postponed?: boolean }[] {
  const s = getState();
  const dateStr = ymd(date);
  const wd = weekdayFromDate(date);
  const result: { entry: ClassEntry; start: string; end: string; postponed?: boolean }[] = [];

  for (const c of s.classes) {
    // recurring on this day
    if (c.repeat && wd && c.days.includes(wd)) {
      const postponed = s.postpones.find((p) => p.classId === c.id && p.originalDate === dateStr);
      if (postponed) {
        result.push({ entry: c, start: c.start, end: c.end, postponed: true });
      } else {
        result.push({ entry: c, start: c.start, end: c.end });
      }
    } else if (!c.repeat && c.singleDate === dateStr) {
      result.push({ entry: c, start: c.start, end: c.end });
    }
  }
  // add postponed-to instances landing today
  for (const p of s.postpones) {
    if (p.newDate === dateStr) {
      const c = s.classes.find((x) => x.id === p.classId);
      if (c) result.push({ entry: c, start: p.newStart, end: p.newEnd });
    }
  }
  return result.sort((a, b) => a.start.localeCompare(b.start));
}