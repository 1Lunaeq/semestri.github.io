import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, FileText, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Shell } from "@/components/Shell";
import { setState, uid, useStore } from "@/lib/store";
import { AssignmentDialog } from "@/components/AssignmentDialog";

export const Route = createFileRoute("/classes/$id")({
  component: ClassDetail,
});

function ClassDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const course = useStore((s) => s.courses.find((c) => c.code === id) || s.classes.find((c) => c.id === id));
  const code = course && "code" in course ? course.code : id;
  const name = course && "name" in course ? course.name : id;
  const notes = useStore((s) => s.notes.filter((n) => n.courseCode === code));
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  
  const tasks = useStore((s) => s.tasks);
  const courseTasks = tasks.filter((t) => t.courseCode === code);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => {
      setState((s) => ({ ...s, notes: [...s.notes, { id: uid(), courseCode: code, filename: f.name, size: f.size, addedAt: new Date().toISOString() }] }));
    });
  };

  // Removed Course Content lessons handlers

  return (
    <Shell theme="dark">
      <div className="mx-auto max-w-3xl px-5 pt-6 md:px-10 md:pt-10">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={() => navigate({ to: "/classes" })} className="grid h-10 w-10 place-items-center rounded-full bg-white/5 active:scale-90"><ChevronLeft className="h-5 w-5" /></button>
          <button className="text-muted-foreground">•••</button>
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-white p-4 text-black">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-black text-white">
              <FileText className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-2xl font-extrabold">{name}</div>
              <div className="mt-1 text-sm text-neutral-500">{code}</div>
            </div>
          </div>
        </motion.div>

        <div className="my-8 h-px bg-white/10" />

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Assignments</h2>
          <button 
            onClick={() => {
              setSelectedAssignmentId(null);
              setAssignmentDialogOpen(true);
            }} 
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition active:scale-90 cursor-pointer" 
            aria-label="Add assignment"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-2 mb-8">
          {courseTasks.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-2xl bg-white/5 p-3 hover:bg-white/10 transition-colors">
              <div 
                onClick={() => {
                  setSelectedAssignmentId(t.id);
                  setAssignmentDialogOpen(true);
                }}
                className="min-w-0 flex-1 cursor-pointer"
              >
                <div className="truncate font-semibold hover:underline">{t.title}</div>
                {t.due && <div className="text-xs text-muted-foreground mt-0.5">Due: {t.due}</div>}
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
                className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold border border-white/5 outline-none text-white cursor-pointer"
              >
                <option value="todo" className="bg-neutral-900 text-white">To do</option>
                <option value="in_progress" className="bg-neutral-900 text-white">In progress</option>
                <option value="done" className="bg-neutral-900 text-white">Completed</option>
              </select>
              <button 
                onClick={() => {
                  if (confirm("Are you sure you want to delete this assignment?")) {
                    setState((s) => ({
                      ...s,
                      tasks: s.tasks.filter((x) => x.id !== t.id),
                    }));
                  }
                }}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition active:scale-90 cursor-pointer ml-2 flex-shrink-0"
                aria-label="Delete assignment"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {courseTasks.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground bg-white/5 rounded-2xl">No assignments yet. Tap + to add.</div>
          )}
        </div>

        <div className="my-8 h-px bg-white/10" />

        <h2 className="mb-3 font-display text-2xl font-bold">Upload Your File</h2>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
          className={`rounded-3xl border-2 border-dashed p-8 text-center transition ${dragOver ? "border-white bg-white/5" : "border-white/20"}`}
        >
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-white/5">
            <Plus className="h-6 w-6" />
          </div>
          <div className="font-semibold">Drag and drop your files</div>
          <div className="mt-1 text-xs text-muted-foreground">JPEG, PNG, PDF, and MP4 formats, up to 50MB</div>
          <input ref={fileRef} type="file" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
          <button onClick={() => fileRef.current?.click()} className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm transition active:scale-95">
            <Upload className="h-4 w-4" /> Select File
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {notes.map((n) => (
            <li key={n.id} className="flex items-center gap-3 rounded-2xl border border-white/10 p-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5"><FileText className="h-4 w-4" /></div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{n.filename}</div>
                <div className="text-xs text-muted-foreground">{(n.size / 1024 / 1024).toFixed(1)}MB · Uploaded</div>
              </div>
              <button onClick={() => setState((s) => ({ ...s, notes: s.notes.filter((x) => x.id !== n.id) }))} className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-white/5"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <div className="h-16" />
        
        <AssignmentDialog
          open={assignmentDialogOpen}
          onOpenChange={setAssignmentDialogOpen}
          assignmentId={selectedAssignmentId}
          defaultCourseCode={code}
        />
      </div>
    </Shell>
  );
}
