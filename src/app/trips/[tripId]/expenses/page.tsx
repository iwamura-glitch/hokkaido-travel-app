"use client";

import { useState, useMemo } from "react";
import { TripHeader } from "@/components/layout/trip-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Plus,
  ArrowRight,
  CheckCircle2,
  Circle,
  Receipt,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────
type ExpCategory =
  | "food"
  | "transport"
  | "accommodation"
  | "activity"
  | "shopping"
  | "other";

interface Person {
  id: string;
  name: string;
  emoji: string;
}

interface Expense {
  id: string;
  paidBy: string;
  amount: number;
  description: string;
  category: ExpCategory;
  date: string;
  splitAmong: string[];
}

interface Settlement {
  from: string;
  to: string;
  amount: number;
  settled: boolean;
}

// ── Constants ─────────────────────────────────────────────────────────
const PEOPLE: Person[] = [
  { id: "iwamura",   name: "岩村", emoji: "🧑" },
  { id: "ishibashi", name: "石橋", emoji: "👩" },
  { id: "takahashi", name: "高橋", emoji: "👱" },
];

const ALL_IDS = PEOPLE.map((p) => p.id);

const CAT_META: Record<ExpCategory, { label: string; color: string }> = {
  food: { label: "食事", color: "bg-orange-100 text-orange-700" },
  transport: { label: "移動", color: "bg-slate-100 text-slate-700" },
  accommodation: { label: "宿泊", color: "bg-indigo-100 text-indigo-700" },
  activity: { label: "観光", color: "bg-blue-100 text-blue-700" },
  shopping: { label: "買い物", color: "bg-pink-100 text-pink-700" },
  other: { label: "その他", color: "bg-muted text-muted-foreground" },
};

const INITIAL_EXPENSES: Expense[] = [
  { id: "e1", paidBy: "iwamura",   amount: 30000, description: "ホテル代（2泊分）",       category: "accommodation", date: "2026-08-10", splitAmong: ALL_IDS },
  { id: "e2", paidBy: "ishibashi", amount: 4500,  description: "ランチ：スープカレー",    category: "food",          date: "2026-08-10", splitAmong: ALL_IDS },
  { id: "e3", paidBy: "takahashi", amount: 12000, description: "移動費：レンタカー",      category: "transport",     date: "2026-08-11", splitAmong: ALL_IDS },
  { id: "e4", paidBy: "iwamura",   amount: 6000,  description: "小樽運河クルーズ",        category: "activity",      date: "2026-08-11", splitAmong: ALL_IDS },
  { id: "e5", paidBy: "ishibashi", amount: 7500,  description: "夜ごはん：ジンギスカン", category: "food",          date: "2026-08-12", splitAmong: ALL_IDS },
];

// ── Algorithm ─────────────────────────────────────────────────────────
function computeBalances(people: Person[], expenses: Expense[]) {
  const paid: Record<string, number> = {};
  const owes: Record<string, number> = {};
  people.forEach((p) => { paid[p.id] = 0; owes[p.id] = 0; });

  expenses.forEach((exp) => {
    paid[exp.paidBy] += exp.amount;
    const share = exp.amount / exp.splitAmong.length;
    exp.splitAmong.forEach((id) => { owes[id] += share; });
  });

  return people.map((p) => ({
    person: p,
    paid: Math.round(paid[p.id]),
    owes: Math.round(owes[p.id]),
    net: Math.round(paid[p.id] - owes[p.id]),
  }));
}

/** 精算ルートを最小化（Greedy法） */
function computeSettlements(
  people: Person[],
  expenses: Expense[]
): Omit<Settlement, "settled">[] {
  const net: Record<string, number> = {};
  people.forEach((p) => { net[p.id] = 0; });

  expenses.forEach((exp) => {
    net[exp.paidBy] += exp.amount;
    const share = exp.amount / exp.splitAmong.length;
    exp.splitAmong.forEach((id) => { net[id] -= share; });
  });

  people.forEach((p) => { net[p.id] = Math.round(net[p.id]); });

  const creditors = people
    .filter((p) => net[p.id] > 0)
    .map((p) => ({ id: p.id, amount: net[p.id] }))
    .sort((a, b) => b.amount - a.amount);

  const debtors = people
    .filter((p) => net[p.id] < 0)
    .map((p) => ({ id: p.id, amount: -net[p.id] }))
    .sort((a, b) => b.amount - a.amount);

  const credArr = creditors.map((c) => ({ ...c }));
  const debtArr = debtors.map((d) => ({ ...d }));
  const result: Omit<Settlement, "settled">[] = [];

  let ci = 0, di = 0;
  while (ci < credArr.length && di < debtArr.length) {
    const cred = credArr[ci];
    const debt = debtArr[di];
    const amount = Math.min(cred.amount, debt.amount);
    if (amount > 0) result.push({ from: debt.id, to: cred.id, amount });
    cred.amount -= amount;
    debt.amount -= amount;
    if (cred.amount < 1) ci++;
    if (debt.amount < 1) di++;
  }
  return result;
}

// ── Add Expense Sheet ─────────────────────────────────────────────────
const selectCls =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/50";

interface AddSheetProps {
  open: boolean;
  onClose: () => void;
  onAdd: (e: Omit<Expense, "id">) => void;
}

function AddExpenseSheet({ open, onClose, onAdd }: AddSheetProps) {
  const [paidBy, setPaidBy] = useState(PEOPLE[0].id);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ExpCategory>("food");
  const [date, setDate] = useState("2026-08-10");
  const [splitAmong, setSplitAmong] = useState<string[]>(ALL_IDS);

  const toggleSplit = (id: string) =>
    setSplitAmong((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseInt(amount.replace(/,/g, ""), 10);
    if (!description.trim() || isNaN(amt) || amt <= 0 || splitAmong.length === 0) return;
    onAdd({ paidBy, amount: amt, description: description.trim(), category, date, splitAmong });
    setAmount("");
    setDescription("");
    onClose();
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-8 max-h-[90dvh] overflow-y-auto">
        <SheetHeader className="px-0 pb-2 pt-1">
          <SheetTitle>支出を記録</SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <div className="space-y-1">
            <Label>金額（円）*</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ¥
              </span>
              <Input
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="pl-7"
                autoFocus
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <Label>内容 *</Label>
            <Input
              placeholder="例：ランチ、ホテル代"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Payer + Category */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>支払った人</Label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className={selectCls}
              >
                {PEOPLE.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.emoji} {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>カテゴリ</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpCategory)}
                className={selectCls}
              >
                {Object.entries(CAT_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="space-y-1">
            <Label>日付</Label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          {/* Split among */}
          <div className="space-y-2">
            <Label>割り勘メンバー</Label>
            <div className="grid grid-cols-2 gap-2">
              {PEOPLE.map((p) => {
                const checked = splitAmong.includes(p.id);
                return (
                  <label
                    key={p.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-sm transition-colors",
                      checked ? "border-primary bg-primary/5" : "border-border"
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleSplit(p.id)}
                    />
                    <span>{p.emoji} {p.name}</span>
                  </label>
                );
              })}
            </div>
            {splitAmong.length > 0 && amount && !isNaN(parseInt(amount)) && (
              <p className="text-xs text-muted-foreground text-right">
                1人当たり ¥{Math.ceil(parseInt(amount) / splitAmong.length).toLocaleString()}
              </p>
            )}
          </div>

          <SheetFooter className="px-0 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              キャンセル
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={!description.trim() || !amount || splitAmong.length === 0}
            >
              記録する
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────
export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [settlements, setSettlements] = useState<Settlement[]>(() =>
    computeSettlements(PEOPLE, INITIAL_EXPENSES).map((s) => ({ ...s, settled: false }))
  );
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(true);

  const addExpense = (exp: Omit<Expense, "id">) => {
    const newExp = { ...exp, id: crypto.randomUUID() };
    const updated = [...expenses, newExp];
    setExpenses(updated);
    setSettlements(
      computeSettlements(PEOPLE, updated).map((s) => ({ ...s, settled: false }))
    );
  };

  const deleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    setSettlements(
      computeSettlements(PEOPLE, updated).map((s) => ({ ...s, settled: false }))
    );
  };

  const toggleSettled = (idx: number) =>
    setSettlements((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, settled: !s.settled } : s))
    );

  const balances = useMemo(() => computeBalances(PEOPLE, expenses), [expenses]);
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const perPerson = Math.round(total / PEOPLE.length);

  const personById = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));
  const unsettled = settlements.filter((s) => !s.settled).length;

  return (
    <div className="flex flex-col">
      <TripHeader
        title="割り勘計算"
        actions={
          <button
            onClick={() => setIsSheetOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            aria-label="支出を追加"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      <div className="mx-auto w-full max-w-lg space-y-4 px-4 py-4">

        {/* ─ Summary ───────────────────────────────────────────────── */}
        <div className="rounded-2xl bg-primary p-4 text-primary-foreground shadow-md">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs opacity-75">合計支出</p>
              <p className="text-3xl font-bold tabular-nums">
                ¥{total.toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs opacity-75">均等割り</p>
              <p className="text-xl font-semibold tabular-nums">
                ¥{perPerson.toLocaleString()}
                <span className="text-sm font-normal opacity-75"> / 人</span>
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.entries(
              expenses.reduce((acc, e) => {
                acc[e.category] = (acc[e.category] ?? 0) + e.amount;
                return acc;
              }, {} as Record<string, number>)
            ) as [ExpCategory, number][])
              .sort(([, a], [, b]) => b - a)
              .map(([cat, amt]) => (
                <span
                  key={cat}
                  className="rounded-full bg-white/20 px-2 py-0.5 text-xs"
                >
                  {CAT_META[cat].label} ¥{amt.toLocaleString()}
                </span>
              ))}
          </div>
        </div>

        {/* ─ Balance board ─────────────────────────────────────────── */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground px-1">
            各自の収支
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {balances.map(({ person, paid, owes, net }) => (
              <div
                key={person.id}
                className={cn(
                  "rounded-xl border bg-card p-3 shadow-sm",
                  net > 0
                    ? "border-emerald-200"
                    : net < 0
                    ? "border-rose-200"
                    : "border-border"
                )}
              >
                <div className="text-2xl">{person.emoji}</div>
                <p className="mt-1 font-medium text-sm">{person.name}</p>
                <p className="text-[10px] text-muted-foreground">
                  支払 ¥{paid.toLocaleString()}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  負担 ¥{owes.toLocaleString()}
                </p>
                <p
                  className={cn(
                    "mt-1.5 text-sm font-bold tabular-nums",
                    net > 0
                      ? "text-emerald-600"
                      : net < 0
                      ? "text-rose-500"
                      : "text-muted-foreground"
                  )}
                >
                  {net > 0 ? `+¥${net.toLocaleString()}` : net < 0 ? `-¥${Math.abs(net).toLocaleString()}` : "精算済"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {net > 0 ? "受け取る" : net < 0 ? "支払う" : "ちょうど"}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ─ Settlement ────────────────────────────────────────────── */}
        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-muted-foreground">
              精算ルート（最小化）
            </h2>
            {unsettled > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                残{unsettled}件
              </span>
            )}
          </div>
          <div className="space-y-2">
            {settlements.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-center text-sm text-emerald-700">
                🎉 全員精算済みです！
              </div>
            ) : (
              settlements.map((s, i) => {
                const from = personById[s.from];
                const to = personById[s.to];
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm transition-opacity",
                      s.settled && "opacity-50"
                    )}
                  >
                    <span className="text-xl">{from.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{from.name}</span>
                        <ArrowRight className="mx-1 inline h-3 w-3 text-muted-foreground" />
                        <span className="font-medium">{to.name}</span>
                        <span className="ml-1 text-xl">{to.emoji}</span>
                      </p>
                      <p className="text-base font-bold tabular-nums text-primary">
                        ¥{s.amount.toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleSettled(i)}
                      className="flex-shrink-0 transition-colors"
                      aria-label={s.settled ? "未精算に戻す" : "精算済みにする"}
                    >
                      {s.settled ? (
                        <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground/40" />
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ─ Expense log ───────────────────────────────────────────── */}
        <section>
          <button
            onClick={() => setLogOpen((v) => !v)}
            className="flex w-full items-center justify-between px-1 py-1 text-sm font-semibold text-muted-foreground"
          >
            <span className="flex items-center gap-1.5">
              <Receipt className="h-4 w-4" />
              支出一覧（{expenses.length}件）
            </span>
            {logOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {logOpen && (
            <div className="mt-2 space-y-2">
              {[...expenses]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((exp) => {
                  const payer = personById[exp.paidBy];
                  const cat = CAT_META[exp.category];
                  return (
                    <div
                      key={exp.id}
                      className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
                    >
                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-muted text-xl">
                        {payer.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-sm truncate">
                            {exp.description}
                          </p>
                          <p className="flex-shrink-0 font-semibold text-sm">
                            ¥{exp.amount.toLocaleString()}
                          </p>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                          <span>{payer.name}が支払い</span>
                          <span>•</span>
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 text-[10px]",
                              cat.color
                            )}
                          >
                            {cat.label}
                          </span>
                          <span>•</span>
                          <span>{exp.splitAmong.length}人で割り勘</span>
                          <span>•</span>
                          <span className="text-[10px]">
                            {new Date(exp.date).toLocaleDateString("ja-JP", {
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteExpense(exp.id)}
                        className="flex-shrink-0 rounded-lg p-1.5 text-muted-foreground/40 transition-colors hover:bg-destructive/10 hover:text-destructive"
                        aria-label="削除"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        <div className="pb-4" />
      </div>

      <AddExpenseSheet
        open={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onAdd={addExpense}
      />
    </div>
  );
}
