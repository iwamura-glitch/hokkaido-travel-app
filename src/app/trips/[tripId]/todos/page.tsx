"use client";

import { useState, useMemo } from "react";
import { TripHeader } from "@/components/layout/trip-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Plus,
  MapPin,
  Flame,
  Clock,
  Sparkles,
  Trash2,
  ListFilter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { HokkaidoArea, TodoCategory } from "@/types/database";

// ── Types ────────────────────────────────────────────────────────────
type Priority = "must_go" | "if_time_allows" | "optional";
type Status = "pending" | "done";

interface TodoItem {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: Status;
  area?: HokkaidoArea;
  category: TodoCategory;
}

// ── Constants ────────────────────────────────────────────────────────
const PRIORITIES: { key: Priority | "all"; label: string; emoji: string }[] = [
  { key: "all", label: "すべて", emoji: "📋" },
  { key: "must_go", label: "絶対行く", emoji: "🔥" },
  { key: "if_time_allows", label: "時間があれば", emoji: "⏰" },
  { key: "optional", label: "任意", emoji: "✨" },
];

const AREAS: { key: HokkaidoArea | "all"; label: string }[] = [
  { key: "all", label: "すべて" },
  { key: "sapporo", label: "札幌" },
  { key: "otaru", label: "小樽" },
  { key: "hakodate", label: "函館" },
  { key: "furano", label: "富良野" },
  { key: "niseko", label: "ニセコ" },
  { key: "asahikawa", label: "旭川" },
  { key: "shiretoko", label: "知床" },
];

const AREA_LABEL: Record<string, string> = Object.fromEntries(
  AREAS.filter((a) => a.key !== "all").map((a) => [a.key, a.label])
);

const CATEGORY_LABEL: Record<TodoCategory, string> = {
  sightseeing: "観光",
  food: "グルメ",
  shopping: "買い物",
  activity: "アクティビティ",
  other: "その他",
};

const PRIORITY_META: Record<Priority, { icon: React.ElementType; color: string }> = {
  must_go: { icon: Flame, color: "text-rose-500" },
  if_time_allows: { icon: Clock, color: "text-amber-500" },
  optional: { icon: Sparkles, color: "text-violet-400" },
};

// ── Demo data ─────────────────────────────────────────────────────────
const INITIAL_TODOS: TodoItem[] = [
  { id: "1", title: "羊ヶ丘展望台", area: "sapporo", category: "sightseeing", priority: "must_go", status: "pending", description: "クラーク博士像でジャンプ写真！" },
  { id: "2", title: "味噌ラーメン（すすきの）", area: "sapporo", category: "food", priority: "must_go", status: "done", description: "地元の人気老舗を探す" },
  { id: "3", title: "北菓楼 北海道銘菓", area: "otaru", category: "shopping", priority: "must_go", status: "pending", description: "バウムクーヘンをお土産に" },
  { id: "4", title: "小樽芸術村", area: "otaru", category: "sightseeing", priority: "if_time_allows", status: "pending" },
  { id: "5", title: "五稜郭タワー", area: "hakodate", category: "sightseeing", priority: "must_go", status: "pending" },
  { id: "6", title: "函館山 夜景", area: "hakodate", category: "sightseeing", priority: "must_go", status: "pending", description: "日没30分後がベスト" },
  { id: "7", title: "ファーム富田（ラベンダー）", area: "furano", category: "sightseeing", priority: "if_time_allows", status: "pending", description: "8月上旬まで見頃" },
  { id: "8", title: "富良野チーズ工房", area: "furano", category: "food", priority: "if_time_allows", status: "pending" },
  { id: "9", title: "ニセコ露天温泉", area: "niseko", category: "activity", priority: "if_time_allows", status: "pending" },
  { id: "10", title: "北海道神宮", area: "sapporo", category: "sightseeing", priority: "optional", status: "pending" },
  { id: "11", title: "白い恋人パーク", area: "sapporo", category: "sightseeing", priority: "optional", status: "done" },
];

// ── Add Dialog ────────────────────────────────────────────────────────
const selectClass =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/50";

interface AddDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: Omit<TodoItem, "id" | "status">) => void;
}

function AddTodoDialog({ open, onClose, onAdd }: AddDialogProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("must_go");
  const [area, setArea] = useState<HokkaidoArea | "">("");
  const [category, setCategory] = useState<TodoCategory>("sightseeing");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      priority,
      area: area || undefined,
      category,
      description: description.trim() || undefined,
    });
    setTitle("");
    setPriority("must_go");
    setArea("");
    setCategory("sightseeing");
    setDescription("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>行き先・やることを追加</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <div className="space-y-1">
            <Label htmlFor="todo-title">タイトル *</Label>
            <Input
              id="todo-title"
              placeholder="例：羊ヶ丘展望台"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="todo-priority">優先度</Label>
              <select
                id="todo-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className={selectClass}
              >
                <option value="must_go">🔥 絶対行く</option>
                <option value="if_time_allows">⏰ 時間があれば</option>
                <option value="optional">✨ 任意</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="todo-area">エリア</Label>
              <select
                id="todo-area"
                value={area}
                onChange={(e) => setArea(e.target.value as HokkaidoArea | "")}
                className={selectClass}
              >
                <option value="">未設定</option>
                {AREAS.filter((a) => a.key !== "all").map((a) => (
                  <option key={a.key} value={a.key}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="todo-category">カテゴリ</Label>
            <select
              id="todo-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TodoCategory)}
              className={selectClass}
            >
              <option value="sightseeing">観光</option>
              <option value="food">グルメ</option>
              <option value="shopping">買い物</option>
              <option value="activity">アクティビティ</option>
              <option value="other">その他</option>
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="todo-desc">メモ（任意）</Label>
            <Textarea
              id="todo-desc"
              placeholder="行くべき理由、注意事項など"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-none"
              rows={2}
            />
          </div>

          <DialogFooter className="-mx-4 -mb-4">
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              追加する
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Todo Card ─────────────────────────────────────────────────────────
interface TodoCardProps {
  item: TodoItem;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function TodoCard({ item, onToggle, onDelete }: TodoCardProps) {
  const meta = PRIORITY_META[item.priority];
  const PIcon = meta.icon;
  const isDone = item.status === "done";

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border bg-card p-3 shadow-sm transition-all",
        isDone ? "border-border/50 opacity-60" : "border-border"
      )}
    >
      <Checkbox
        checked={isDone}
        onCheckedChange={() => onToggle(item.id)}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "font-medium leading-snug",
            isDone && "line-through text-muted-foreground"
          )}
        >
          {item.title}
        </p>
        {item.description && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {item.description}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap gap-1">
          <span className={cn("flex items-center gap-0.5 text-xs", meta.color)}>
            <PIcon className="h-3 w-3" />
          </span>
          {item.area && (
            <Badge variant="secondary" className="h-4 gap-0.5 px-1.5 text-[10px]">
              <MapPin className="h-2.5 w-2.5" />
              {AREA_LABEL[item.area]}
            </Badge>
          )}
          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
            {CATEGORY_LABEL[item.category]}
          </Badge>
        </div>
      </div>
      <button
        onClick={() => onDelete(item.id)}
        className="flex-shrink-0 rounded-md p-1 text-muted-foreground/40 transition-colors hover:bg-destructive/10 hover:text-destructive"
        aria-label="削除"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────
export default function TodosPage() {
  const [todos, setTodos] = useState<TodoItem[]>(INITIAL_TODOS);
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [areaFilter, setAreaFilter] = useState<HokkaidoArea | "all">("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const toggleTodo = (id: string) =>
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "done" ? "pending" : "done" }
          : t
      )
    );

  const deleteTodo = (id: string) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const addTodo = (item: Omit<TodoItem, "id" | "status">) =>
    setTodos((prev) => [
      ...prev,
      { ...item, id: crypto.randomUUID(), status: "pending" },
    ]);

  const filteredTodos = useMemo(() => {
    return todos.filter((t) => {
      const matchPriority =
        priorityFilter === "all" || t.priority === priorityFilter;
      const matchArea = areaFilter === "all" || t.area === areaFilter;
      return matchPriority && matchArea;
    });
  }, [todos, priorityFilter, areaFilter]);

  const overallDone = todos.filter((t) => t.status === "done").length;
  const overallPct = todos.length
    ? Math.round((overallDone / todos.length) * 100)
    : 0;

  const priorityStats = useMemo(
    () =>
      (["must_go", "if_time_allows", "optional"] as Priority[]).map((key) => {
        const items = todos.filter((t) => t.priority === key);
        const done = items.filter((t) => t.status === "done").length;
        return { key, total: items.length, done, pct: items.length ? Math.round((done / items.length) * 100) : 0 };
      }),
    [todos]
  );

  return (
    <div className="flex flex-col">
      <TripHeader
        title="ToDoリスト"
        actions={
          <button
            onClick={() => setIsDialogOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            aria-label="ToDoを追加"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      {/* Sticky filter area */}
      <div className="sticky top-14 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-lg px-4 pb-3 pt-3 space-y-3">

          {/* Overall progress */}
          <Progress value={overallPct}>
            <ProgressLabel className="text-xs">全体の進捗</ProgressLabel>
            <ProgressValue className="text-xs">
              {() => `${overallDone}/${todos.length} 完了`}
            </ProgressValue>
          </Progress>

          {/* Priority cards */}
          <div className="grid grid-cols-3 gap-2">
            {priorityStats.map((stat) => {
              const p = PRIORITIES.find((p) => p.key === stat.key)!;
              const isActive = priorityFilter === stat.key;
              return (
                <button
                  key={stat.key}
                  onClick={() =>
                    setPriorityFilter(
                      isActive ? "all" : (stat.key as Priority)
                    )
                  }
                  className={cn(
                    "rounded-xl border p-2.5 text-left transition-all",
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card"
                  )}
                >
                  <p className="text-base leading-none">{p.emoji}</p>
                  <p className="mt-1 text-xs font-medium leading-tight">
                    {p.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {stat.done}/{stat.total}
                  </p>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${stat.pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Area chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {AREAS.map((area) => {
              const isActive = areaFilter === area.key;
              return (
                <button
                  key={area.key}
                  onClick={() =>
                    setAreaFilter(area.key as HokkaidoArea | "all")
                  }
                  className={cn(
                    "flex-shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {area.key !== "all" && (
                    <span className="mr-0.5">
                      <MapPin className="inline h-2.5 w-2.5" />
                    </span>
                  )}
                  {area.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Todo list */}
      <div className="mx-auto w-full max-w-lg px-4 py-3 space-y-2">
        {filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
            <ListFilter className="h-10 w-10 opacity-30" />
            <p className="text-sm">条件に一致するToDoがありません</p>
            <button
              onClick={() => {
                setPriorityFilter("all");
                setAreaFilter("all");
              }}
              className="text-xs text-primary underline"
            >
              フィルターをリセット
            </button>
          </div>
        ) : (
          filteredTodos.map((item) => (
            <TodoCard
              key={item.id}
              item={item}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          ))
        )}
        <div className="pb-4" />
      </div>

      <AddTodoDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onAdd={addTodo}
      />
    </div>
  );
}
