"use client";

import { useState } from "react";
import { TripHeader } from "@/components/layout/trip-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Plane,
  Hotel,
  ShoppingBag,
  ArrowRight,
  Copy,
  CalendarDays,
  Clock,
  MapPin,
  FileText,
  Laptop,
  Shirt,
  FlaskConical,
  Pill,
  Package,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PackingCategory } from "@/types/database";

// ── Types ────────────────────────────────────────────────────────────
interface Flight {
  id: string;
  direction: "outbound" | "return";
  airline: string;
  flightNumber: string;
  departure: { airport: string; time: string; terminal?: string };
  arrival: { airport: string; time: string; terminal?: string };
  bookingRef?: string;
  notes?: string;
}

interface HotelInfo {
  id: string;
  area: string;
  name: string;
  address?: string;
  checkIn: string;
  checkOut: string;
  bookingRef?: string;
  notes?: string;
}

interface PackingItem {
  id: string;
  name: string;
  category: PackingCategory;
  isChecked: boolean;
}

// ── Demo data ─────────────────────────────────────────────────────────
const DEMO_FLIGHTS: Flight[] = [
  {
    id: "f1",
    direction: "outbound",
    airline: "ANA",
    flightNumber: "NH061",
    departure: { airport: "羽田空港 (HND)", time: "2026-08-10 08:00", terminal: "第2ターミナル" },
    arrival: { airport: "新千歳空港 (CTS)", time: "2026-08-10 09:40", terminal: "国内線ターミナル" },
    bookingRef: "ANA-123456",
    notes: "受託手荷物 23kg×4個 / チェックイン締切 07:30",
  },
  {
    id: "f2",
    direction: "return",
    airline: "ANA",
    flightNumber: "NH064",
    departure: { airport: "新千歳空港 (CTS)", time: "2026-08-15 18:30", terminal: "国内線ターミナル" },
    arrival: { airport: "羽田空港 (HND)", time: "2026-08-15 20:10", terminal: "第2ターミナル" },
    bookingRef: "ANA-123457",
  },
];

const DEMO_HOTELS: HotelInfo[] = [
  {
    id: "h1",
    area: "札幌",
    name: "JRタワーホテル日航札幌",
    address: "北海道札幌市中央区北2条西2丁目",
    checkIn: "2026-08-10",
    checkOut: "2026-08-12",
    bookingRef: "JR-789123",
    notes: "禁煙ツイン × 2部屋",
  },
  {
    id: "h2",
    area: "函館",
    name: "湯の川観光ホテル 祥苑",
    address: "北海道函館市湯川町2丁目",
    checkIn: "2026-08-12",
    checkOut: "2026-08-14",
    bookingRef: "SY-456789",
    notes: "温泉付き。夕食・朝食プラン",
  },
  {
    id: "h3",
    area: "富良野",
    name: "ふらのリゾートホテル ラテール",
    address: "北海道富良野市北の峰町",
    checkIn: "2026-08-14",
    checkOut: "2026-08-15",
    bookingRef: "FL-321654",
  },
];

const INITIAL_PACKING: PackingItem[] = [
  { id: "pk1", name: "Tシャツ（4枚）", category: "clothing", isChecked: true },
  { id: "pk2", name: "パーカー / 薄手ジャケット", category: "clothing", isChecked: false },
  { id: "pk3", name: "下着・靴下（日数分）", category: "clothing", isChecked: true },
  { id: "pk4", name: "動きやすいパンツ", category: "clothing", isChecked: false },
  { id: "pk5", name: "スマートフォン + 充電器", category: "electronics", isChecked: true },
  { id: "pk6", name: "モバイルバッテリー", category: "electronics", isChecked: false },
  { id: "pk7", name: "カメラ + メモリーカード", category: "electronics", isChecked: false },
  { id: "pk8", name: "イヤホン", category: "electronics", isChecked: false },
  { id: "pk9", name: "身分証明書（免許証等）", category: "documents", isChecked: true },
  { id: "pk10", name: "予約確認書（フライト・ホテル）", category: "documents", isChecked: true },
  { id: "pk11", name: "クレジットカード", category: "documents", isChecked: false },
  { id: "pk12", name: "現金（5万円程度）", category: "documents", isChecked: false },
  { id: "pk13", name: "歯ブラシ・歯磨き粉", category: "toiletries", isChecked: true },
  { id: "pk14", name: "日焼け止め（SPF50+）", category: "toiletries", isChecked: false },
  { id: "pk15", name: "虫除けスプレー", category: "toiletries", isChecked: false },
  { id: "pk16", name: "シャンプー・コンディショナー", category: "toiletries", isChecked: false },
  { id: "pk17", name: "常備薬（頭痛・胃腸）", category: "medicine", isChecked: false },
  { id: "pk18", name: "酔い止め薬", category: "medicine", isChecked: false },
  { id: "pk19", name: "エコバッグ", category: "other", isChecked: false },
  { id: "pk20", name: "折り畳み傘", category: "other", isChecked: true },
];

// ── Category config ────────────────────────────────────────────────
const PACKING_CATEGORIES: {
  key: PackingCategory;
  label: string;
  icon: React.ElementType;
}[] = [
  { key: "clothing", label: "衣類", icon: Shirt },
  { key: "electronics", label: "電子機器", icon: Laptop },
  { key: "documents", label: "書類・貴重品", icon: FileText },
  { key: "toiletries", label: "洗面道具", icon: FlaskConical },
  { key: "medicine", label: "薬", icon: Pill },
  { key: "other", label: "その他", icon: Package },
];

// ── Sub-components ────────────────────────────────────────────────────
function FlightCard({ flight }: { flight: Flight }) {
  const isOutbound = flight.direction === "outbound";
  const [, depTime] = flight.departure.time.split(" ");
  const [, arrTime] = flight.arrival.time.split(" ");
  const depDate = new Date(flight.departure.time);

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      {/* Direction badge */}
      <div
        className={cn(
          "flex items-center gap-2 px-4 py-2 text-xs font-medium",
          isOutbound
            ? "bg-primary/10 text-primary"
            : "bg-accent/20 text-amber-700"
        )}
      >
        <Plane
          className={cn(
            "h-3.5 w-3.5",
            !isOutbound && "rotate-180"
          )}
        />
        {isOutbound ? "往路（行き）" : "復路（帰り）"}
        <span className="ml-auto">
          {depDate.toLocaleDateString("ja-JP", {
            month: "long",
            day: "numeric",
            weekday: "short",
          })}
        </span>
      </div>

      <div className="px-4 py-3 space-y-3">
        {/* Route */}
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-xl font-bold tabular-nums">{depTime}</p>
            <p className="text-xs text-muted-foreground truncate">
              {flight.departure.airport}
            </p>
            {flight.departure.terminal && (
              <p className="text-[10px] text-muted-foreground">
                {flight.departure.terminal}
              </p>
            )}
          </div>

          <div className="flex flex-col items-center flex-shrink-0 px-2">
            <p className="text-[10px] text-muted-foreground font-medium">
              {flight.airline} {flight.flightNumber}
            </p>
            <div className="mt-0.5 flex items-center gap-1 text-muted-foreground/50">
              <div className="h-px w-8 bg-current" />
              <Plane className="h-3 w-3" />
              <div className="h-px w-8 bg-current" />
            </div>
          </div>

          <div className="flex-1 min-w-0 text-right">
            <p className="text-xl font-bold tabular-nums">{arrTime}</p>
            <p className="text-xs text-muted-foreground truncate">
              {flight.arrival.airport}
            </p>
            {flight.arrival.terminal && (
              <p className="text-[10px] text-muted-foreground">
                {flight.arrival.terminal}
              </p>
            )}
          </div>
        </div>

        {/* Booking ref */}
        {flight.bookingRef && (
          <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
            <div>
              <p className="text-[10px] text-muted-foreground">予約番号</p>
              <p className="font-mono text-sm font-medium">{flight.bookingRef}</p>
            </div>
            <button
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
              aria-label="コピー"
            >
              <Copy className="h-3 w-3" />
              コピー
            </button>
          </div>
        )}

        {/* Notes */}
        {flight.notes && (
          <p className="text-xs text-muted-foreground">{flight.notes}</p>
        )}
      </div>
    </div>
  );
}

function HotelCard({ hotel }: { hotel: HotelInfo }) {
  const checkIn = new Date(hotel.checkIn);
  const checkOut = new Date(hotel.checkOut);
  const nights = Math.round(
    (checkOut.getTime() - checkIn.getTime()) / 86400000
  );
  const fmt = (d: Date) =>
    d.toLocaleDateString("ja-JP", {
      month: "long",
      day: "numeric",
      weekday: "short",
    });

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 bg-indigo-50 px-4 py-2 text-xs font-medium text-indigo-700">
        <Hotel className="h-3.5 w-3.5" />
        {hotel.area}
        <span className="ml-auto">{nights}泊</span>
      </div>

      <div className="px-4 py-3 space-y-2">
        <p className="font-semibold leading-snug">{hotel.name}</p>

        {hotel.address && (
          <p className="flex items-start gap-1 text-xs text-muted-foreground">
            <MapPin className="mt-0.5 h-3 w-3 flex-shrink-0" />
            {hotel.address}
          </p>
        )}

        {/* Check-in / out */}
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-green-600" />
            <span>
              <span className="text-muted-foreground">IN</span>{" "}
              <span className="font-medium">{fmt(checkIn)}</span>
            </span>
          </div>
          <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-rose-500" />
            <span>
              <span className="text-muted-foreground">OUT</span>{" "}
              <span className="font-medium">{fmt(checkOut)}</span>
            </span>
          </div>
        </div>

        {hotel.bookingRef && (
          <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
            <div>
              <p className="text-[10px] text-muted-foreground">予約番号</p>
              <p className="font-mono text-sm font-medium">{hotel.bookingRef}</p>
            </div>
            <button className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted">
              <Copy className="h-3 w-3" />
              コピー
            </button>
          </div>
        )}

        {hotel.notes && (
          <p className="text-xs text-muted-foreground">{hotel.notes}</p>
        )}
      </div>
    </div>
  );
}

function PackingSection({
  items,
  onToggle,
}: {
  items: PackingItem[];
  onToggle: (id: string) => void;
}) {
  const checkedCount = items.filter((i) => i.isChecked).length;
  const pct = items.length ? Math.round((checkedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Overall packing progress */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <Progress value={pct}>
          <ProgressLabel className="text-sm font-medium">
            <CheckCircle2 className="mr-1 inline h-4 w-4 text-primary" />
            準備の進捗
          </ProgressLabel>
          <ProgressValue>
            {() => `${checkedCount}/${items.length}`}
          </ProgressValue>
        </Progress>
        {pct === 100 && (
          <p className="mt-2 text-center text-xs text-primary font-medium">
            🎉 準備完了！
          </p>
        )}
      </div>

      {/* Categories */}
      {PACKING_CATEGORIES.map(({ key, label, icon: Icon }) => {
        const catItems = items.filter((i) => i.category === key);
        if (catItems.length === 0) return null;
        const catDone = catItems.filter((i) => i.isChecked).length;

        return (
          <div key={key} className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
              <Icon className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{label}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {catDone}/{catItems.length}
              </span>
            </div>
            <ul className="divide-y divide-border/50">
              {catItems.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
                  <Checkbox
                    checked={item.isChecked}
                    onCheckedChange={() => onToggle(item.id)}
                  />
                  <span
                    className={cn(
                      "flex-1 text-sm",
                      item.isChecked && "line-through text-muted-foreground"
                    )}
                  >
                    {item.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────
export default function BookletPage() {
  const [activeTab, setActiveTab] = useState("flights");
  const [packingItems, setPackingItems] = useState<PackingItem[]>(INITIAL_PACKING);

  const togglePacking = (id: string) =>
    setPackingItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isChecked: !item.isChecked } : item
      )
    );

  return (
    <div className="flex flex-col">
      <TripHeader title="旅のしおり" />

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col"
      >
        {/* Sticky tab bar */}
        <div className="sticky top-14 z-30 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-sm">
          <TabsList className="mx-auto flex w-full max-w-lg">
            <TabsTrigger value="flights" className="flex-1 gap-1.5 text-xs">
              <Plane className="h-3.5 w-3.5" />
              フライト
            </TabsTrigger>
            <TabsTrigger value="hotels" className="flex-1 gap-1.5 text-xs">
              <Hotel className="h-3.5 w-3.5" />
              ホテル
            </TabsTrigger>
            <TabsTrigger value="packing" className="flex-1 gap-1.5 text-xs">
              <ShoppingBag className="h-3.5 w-3.5" />
              持ち物
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Flights tab */}
        <TabsContent value="flights">
          <div className="mx-auto w-full max-w-lg space-y-3 px-4 py-4">
            <p className="text-xs text-muted-foreground px-1">
              ✈️ 計 {DEMO_FLIGHTS.length} フライト登録済み
            </p>
            {DEMO_FLIGHTS.map((flight) => (
              <FlightCard key={flight.id} flight={flight} />
            ))}

            {/* Trip overview */}
            <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
              <p className="text-sm font-semibold">旅程サマリー</p>
              <div className="flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-primary" />
                <span>2026年8月10日（月）〜 8月15日（土）</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-primary" />
                <span>5泊6日</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-primary" />
                <span>札幌 → 函館 → 富良野</span>
              </div>
            </div>
            <div className="pb-4" />
          </div>
        </TabsContent>

        {/* Hotels tab */}
        <TabsContent value="hotels">
          <div className="mx-auto w-full max-w-lg space-y-3 px-4 py-4">
            <p className="text-xs text-muted-foreground px-1">
              🏨 計 {DEMO_HOTELS.length} ホテル登録済み
            </p>
            {DEMO_HOTELS.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
            <div className="pb-4" />
          </div>
        </TabsContent>

        {/* Packing tab */}
        <TabsContent value="packing">
          <div className="mx-auto w-full max-w-lg px-4 py-4">
            <PackingSection items={packingItems} onToggle={togglePacking} />
            <div className="pb-4" />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
