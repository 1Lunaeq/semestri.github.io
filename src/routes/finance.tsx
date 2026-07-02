import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, ChevronRight, Eye, EyeOff, PlusCircle, Target } from "lucide-react";
import { Shell } from "@/components/Shell";
import { WaveShader } from "@/components/WaveShader";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { setState, uid, useStore } from "@/lib/store";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/finance")({
  component: Finance,
  head: () => ({ meta: [{ title: "Finance — Semestri" }, { name: "description", content: "Track balance, expenses and set budgets." }] }),
});

const CATEGORIES = ["All", "Academic", "Food", "Travel", "Utensils", "Subscription", "Shopping"];
const MERCHANT_COLOR: Record<string, string> = {
  Netflix: "bg-red-600 text-white",
  Starbucks: "bg-emerald-700 text-white",
  Uber: "bg-neutral-900 text-white border border-white/10",
  Amazon: "bg-neutral-900 text-white border border-white/10",
};

function fmtBDT(n: number) {
  return "৳" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function Finance() {
  const balance = useStore((s) => s.balance);
  const txs = useStore((s) => s.transactions);
  const [hidden, setHidden] = useState(false);
  const [cat, setCat] = useState("All");
  const [openAdd, setOpenAdd] = useState(false);
  const [openBudget, setOpenBudget] = useState(false);
  const [openAnalytics, setOpenAnalytics] = useState(false);

  const filtered = useMemo(() => txs.filter((t) => cat === "All" || t.category.toLowerCase().includes(cat.toLowerCase())), [txs, cat]);
  const maskedString = "৳" + "*".repeat(String(Math.round(balance)).length + 3);

  return (
    <Shell theme="dark">
      <div className="mx-auto max-w-5xl px-5 pt-6 md:px-10 md:pt-10">
        <h1 className="mb-5 font-display text-6xl font-extrabold tracking-tight md:text-7xl">Finance</h1>

        {/* Credit-card aspect balance */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative mx-auto aspect-[1.586/1] w-full max-w-md overflow-hidden rounded-3xl bg-card p-6">
          <WaveShader />
          <div className="relative flex h-full flex-col justify-between">
            <div className="text-sm text-muted-foreground">Total balance</div>
            <div className="flex items-end justify-between gap-3">
              <motion.div key={hidden ? "h" : "v"} initial={{ opacity: 0.2 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="font-display text-5xl font-extrabold tracking-tight md:text-6xl">
                {hidden ? maskedString : <AnimatedNumber value={balance} format={fmtBDT} />}
              </motion.div>
              <button onClick={() => setHidden((h) => !h)} aria-label="Toggle visibility" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 transition active:scale-90">
                {hidden ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Quick actions */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { label: "Add Expense", Icon: PlusCircle, onClick: () => setOpenAdd(true) },
            { label: "View Analytics", Icon: BarChart3, onClick: () => setOpenAnalytics(true) },
            { label: "Set Budget", Icon: Target, onClick: () => setOpenBudget(true) },
          ].map(({ label, Icon, onClick }, i) => (
            <motion.button key={label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }} onClick={onClick} className="flex flex-col items-center justify-center gap-2 rounded-3xl bg-card p-5 transition active:scale-[0.97]">
              <Icon className="h-6 w-6" strokeWidth={1.5} />
              <div className="text-xs">{label}</div>
            </motion.button>
          ))}
        </div>

        {/* Categories */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${cat === c ? "bg-foreground text-background" : "bg-card"}`}>{c}</button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Recent Transaction</h2>
          <button className="text-sm text-muted-foreground hover:underline">View all</button>
        </div>

        <ul className="mt-3 divide-y divide-white/10">
          {filtered.map((t, i) => (
            <motion.li key={t.id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center gap-4 py-4">
              <div className={`grid h-11 w-11 place-items-center rounded-2xl font-bold ${MERCHANT_COLOR[t.name] ?? "bg-white/5"}`}>{t.name[0]}</div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{t.name}</div>
                <div className="text-sm text-muted-foreground">{t.category}</div>
              </div>
              <div className={`font-semibold tabular-nums ${t.amount < 0 ? "" : "text-tag-green"}`}>{t.amount < 0 ? "-" : "+"}{fmtBDT(Math.abs(t.amount))}</div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </motion.li>
          ))}
          {filtered.length === 0 && <li className="py-8 text-center text-sm text-muted-foreground">No transactions.</li>}
        </ul>
        <div className="h-16" />
      </div>

      <AddExpense open={openAdd} onOpenChange={setOpenAdd} />
      <Budget open={openBudget} onOpenChange={setOpenBudget} />
      <Analytics open={openAnalytics} onOpenChange={setOpenAnalytics} />
    </Shell>
  );
}

function AddExpense({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const save = () => {
    const a = parseFloat(amount);
    if (!name || !a) return;
    setState((s) => ({
      ...s,
      balance: s.balance - a,
      transactions: [{ id: uid(), name, category, amount: -a, date: new Date().toISOString() }, ...s.transactions],
    }));
    onOpenChange(false);
    setName(""); setAmount("");
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">Add expense</DialogTitle></DialogHeader>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="w-full rounded-xl border border-border bg-background px-3 py-2" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2">
          {CATEGORIES.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
        </select>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" placeholder="Amount" className="w-full rounded-xl border border-border bg-background px-3 py-2" />
        <button onClick={save} className="rounded-full bg-foreground py-3 font-semibold text-background active:scale-95">Save</button>
      </DialogContent>
    </Dialog>
  );
}

function Budget({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [amt, setAmt] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">Set monthly budget</DialogTitle></DialogHeader>
        <input value={amt} onChange={(e) => setAmt(e.target.value)} type="number" placeholder="Amount in ৳" className="w-full rounded-xl border border-border bg-background px-3 py-2" />
        <button onClick={() => onOpenChange(false)} className="rounded-full bg-foreground py-3 font-semibold text-background active:scale-95">Save</button>
      </DialogContent>
    </Dialog>
  );
}

function Analytics({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  // heatmap of 30 days, seeded random-ish
  const cells = Array.from({ length: 30 }, (_, i) => (Math.sin(i * 2.1) + 1) / 2);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">30-day spending</DialogTitle></DialogHeader>
        <div className="grid grid-cols-10 gap-1.5">
          {cells.map((v, i) => (
            <div key={i} className="aspect-square rounded" style={{ backgroundColor: `oklch(0.9 0 0 / ${0.15 + v * 0.85})` }} />
          ))}
        </div>
        <div className="text-xs text-muted-foreground">Brighter = higher spend.</div>
      </DialogContent>
    </Dialog>
  );
}
