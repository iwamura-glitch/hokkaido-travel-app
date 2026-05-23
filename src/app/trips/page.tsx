import Link from "next/link";
import {
  CalendarDays,
  Users,
  MapPin,
  ChevronRight,
  Plus,
  Snowflake,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

const DEMO_TRIPS = [
  {
    id: "demo",
    name: "北海道旅行 2026",
    description: "友人4人で行く夏の北海道！",
    startDate: "2026-08-10",
    endDate: "2026-08-15",
    memberCount: 4,
    areas: ["札幌", "小樽", "富良野"],
    status: "upcoming" as const,
  },
];

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  upcoming: { label: "予定", color: "bg-primary/10 text-primary" },
  ongoing: { label: "旅行中", color: "bg-green-100 text-green-700" },
  past: { label: "完了", color: "bg-muted text-muted-foreground" },
};

function formatDateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const fmt = (d: Date) =>
    d.toLocaleDateString("ja-JP", { month: "long", day: "numeric" });
  const nights = Math.round((e.getTime() - s.getTime()) / 86400000);
  return `${fmt(s)} 〜 ${fmt(e)}（${nights}泊）`;
}

export default function TripsPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 px-4 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between">
          <div className="flex items-center gap-2">
            <Snowflake className="h-5 w-5 text-primary" />
            <span className="text-base font-bold tracking-tight">旅行プラン</span>
          </div>
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            aria-label="新しい旅行を作成"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-5">
        <p className="mb-4 text-sm text-muted-foreground">
          {DEMO_TRIPS.length}件の旅行プラン
        </p>

        <ul className="space-y-3">
          {DEMO_TRIPS.map((trip) => {
            const status = STATUS_LABEL[trip.status];
            return (
              <li key={trip.id}>
                <Link
                  href={`/trips/${trip.id}/itinerary`}
                  className="group flex items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md active:scale-[0.99]"
                >
                  {/* Icon */}
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                    ⛄
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <h2 className="truncate font-semibold text-foreground">
                      {trip.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {trip.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDateRange(trip.startDate, trip.endDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {trip.memberCount}人
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {trip.areas.map((area) => (
                        <Badge
                          key={area}
                          variant="secondary"
                          className="flex items-center gap-0.5 px-2 py-0 text-xs"
                        >
                          <MapPin className="h-2.5 w-2.5" />
                          {area}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <ChevronRight className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
