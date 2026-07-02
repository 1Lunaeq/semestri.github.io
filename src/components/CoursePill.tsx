import { useStore } from "@/lib/store";

export function CoursePill({ code, className = "" }: { code: string; className?: string }) {
  const course = useStore((s) => s.courses.find((c) => c.code === code));
  const color = course?.color ?? "blue";
  const textOnColor = color === "yellow" ? "text-black" : "text-white";
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-[10px] font-bold tracking-wide bg-tag-${color} ${textOnColor} ${className}`}>
      {code}
    </span>
  );
}