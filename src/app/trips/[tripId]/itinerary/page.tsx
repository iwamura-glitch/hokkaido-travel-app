"use client";

import { useState } from "react";
import { TripHeader } from "@/components/layout/trip-header";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CalendarDays,
  MapPin,
  Clock,
  Utensils,
  Waves,
  Camera,
  ShoppingBag,
  Bus,
  Hotel,
  HelpCircle,
  Plus,
  ListFilter,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Category =
  | "sightseeing"
  | "food"
  | "hot_spring"
  | "shopping"
  | "transport"
  | "accommodation"
  | "activity"
  | "other";

interface ItineraryItem {
  id: string;
  title: string;
  location?: string;
  startTime?: string;
  endTime?: string;
  category: Category;
  status: "confirmed" | "tentative";
  memo?: string;
}

interface DayGroup {
  date: string | null;
  label: string;
  items: ItineraryItem[];
}

const CATEGORY_META: Record<
  Category,
  { icon: React.ElementType; color: string; label: string }
> = {
  sightseeing: { icon: Camera, color: "text-blue-500 bg-blue-50", label: "観光" },
  food: { icon: Utensils, color: "text-orange-500 bg-orange-50", label: "グルメ" },
  hot_spring: { icon: Waves, color: "text-red-400 bg-red-50", label: "温泉" },
  shopping: { icon: ShoppingBag, color: "text-pink-500 bg-pink-50", label: "買い物" },
  transport: { icon: Bus, color: "text-gray-500 bg-gray-100", label: "移動" },
  accommodation: { icon: Hotel, color: "text-indigo-500 bg-indigo-50", label: "宿泊" },
  activity: { icon: Camera, color: "text-green-500 bg-green-50", label: "アクティビティ" },
  other: { icon: HelpCircle, color: "text-gray-400 bg-gray-50", label: "その他" },
};

const DEMO_DAYS: DayGroup[] = [
  {
    date: null,
    label: "日程未定",
    items: [
      {
        id: "u1",
        title: "青の池（美瑛）",
        location: "北海道上川郡美瑛町",
        category: "sightseeing",
        status: "tentative",
        memo: "早朝が空いていてきれい",
      },
      {
        id: "u2",
        title: "函館朝市",
        location: "函館市若松町",
        category: "food",
        status: "tentative",
      },
    ],
  },
  {
    date: "2026-08-10",
    label: "1日目 — 8月10日（月）",
    items: [
      {
        id: "d1-1",
        title: "新千歳空港 到着",
        startTime: "10:30",
        category: "transport",
        status: "confirmed",
      },
      {
        id: "d1-2",
        title: "ランチ：スープカレー吉田商店",
        location: "札幌市中央区",
        startTime: "12:30",
        endTime: "13:30",
        category: "food",
        status: "confirmed",
        memo: "激辛がおすすめ",
      },
      {
        id: "d1-3",
        title: "北海道大学 キャンパス散策",
        location: "札幌市北区",
        startTime: "14:30",
        endTime: "16:00",
        category: "sightseeing",
        status: "confirmed",
      },
      {
        id: "d1-4",
        title: "ホテル チェックイン",
        location: "札幌グランドホテル",
        startTime: "16:00",
        category: "accommodation",
        status: "confirmed",
      },
      {
        id: "d1-5",
        title: "すすきの 夜ごはん＆飲み",
        location: "札幌市中央区",
        startTime: "19:00",
        category: "food",
        status: "tentative",
      },
    ],
  },
  {
    date: "2026-08-11",
    label: "2日目 — 8月11日（火）",
    items: [
      {
        id: "d2-1",
        title: "小樽 運河クルーズ",
        location: "小樽市港町",
        startTime: "10:00",
        endTime: "11:00",
        category: "activity",
        status: "confirmed",
      },
      {
        id: "d2-2",
        title: "小樽オルゴール堂",
        location: "小樽市住吉町",
        startTime: "11:30",
        category: "shopping",
        status: "tentative",
      },
    ],
  },
];

function ItemCard({ item }: { item: ItineraryItem }) {
  const meta = CATEGORY_META[item.category];
  const Icon = meta.icon;

  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border bg-card p-3 shadow-sm transition-all active:scale-[0.99]",
        item.status === "tentative"
          ? "border-dashed border-border/80 opacity-80"
          : "border-border"
      )}
    >
      <div
        className={cn(
          "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg",
          meta.color
        )}
      >
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium leading-snug">{item.title}</p>
          {item.status === "tentative" && (
            <span className="flex-shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              仮
            </span>
          )}
        </div>
        {(item.startTime || item.location) && (
          <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
            {item.startTime && (
              <span className="flex items-center gap-0.5">
                <Clock className="h-3 w-3" />
                {item.startTime}
                {item.endTime && ` 〜 ${item.endTime}`}
              </span>
            )}
            {item.location && (
              <span className="flex items-center gap-0.5 truncate">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                {item.location}
              </span>
            )}
          </div>
        )}
        {item.memo && (
          <p className="mt-1 text-xs text-muted-foreground">{item.memo}</p>
        )}
      </div>
    </div>
  );
}

export default function ItineraryPage() {
  const [activeTab, setActiveTab] = useState<"list" | "calendar">("list");

  return (
    <div className="flex flex-col">
      <TripHeader
        title="北海道旅行 2026"
        actions={
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90"
            aria-label="予定を追加"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      {/* Tab bar */}
      <div className="sticky top-14 z-30 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "list" | "calendar")}
          >
            <TabsList className="h-8">
              <TabsTrigger value="list" className="h-7 px-3 text-xs">
                リスト
              </TabsTrigger>
              <TabsTrigger value="calendar" className="h-7 px-3 text-xs">
                カレンダー
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <button className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted">
            <ListFilter className="h-3.5 w-3.5" />
            絞り込み
          </button>
        </div>
      </div>

      {/* List view */}
      <div className="mx-auto w-full max-w-lg space-y-6 px-4 py-4">
        {DEMO_DAYS.map((day) => (
          <section key={day.date ?? "undecided"}>
            <div className="mb-2 flex items-center gap-2">
              <CalendarDays
                className={cn(
                  "h-4 w-4",
                  day.date ? "text-primary" : "text-muted-foreground"
                )}
              />
              <h2
                className={cn(
                  "text-sm font-semibold",
                  !day.date && "text-muted-foreground"
                )}
              >
                {day.label}
              </h2>
              <Badge variant="secondary" className="px-1.5 py-0 text-xs">
                {day.items.length}件
              </Badge>
            </div>
            <div className="space-y-2">
              {day.items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ))}

        <div className="pb-4 text-center text-xs text-muted-foreground">
          ＋ 予定を追加するには右上のボタンをタップ
        </div>
      </div>
    </div>
  );
}
