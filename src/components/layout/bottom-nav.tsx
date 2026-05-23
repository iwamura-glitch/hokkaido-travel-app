"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ListTodo,
  Camera,
  BookMarked,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { segment: "itinerary", label: "旅程", icon: CalendarDays },
  { segment: "todos", label: "ToDo", icon: ListTodo },
  { segment: "timeline", label: "タイムライン", icon: Camera, center: true },
  { segment: "booklet", label: "しおり", icon: BookMarked },
  { segment: "expenses", label: "割り勘", icon: Wallet },
];

export function BottomNav() {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const tripId = segments[2];
  const currentSegment = segments[3];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur-sm"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-16 max-w-lg items-stretch justify-around">
        {NAV_ITEMS.map((item) => {
          const href = `/trips/${tripId}/${item.segment}`;
          const isActive = currentSegment === item.segment;

          if (item.center) {
            return (
              <Link
                key={item.segment}
                href={href}
                className="relative flex flex-1 flex-col items-center justify-center gap-0.5"
              >
                <span
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-full shadow-md transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-primary/30"
                      : "bg-primary/10 text-primary hover:bg-primary/20"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.segment}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-0.5 px-1 transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon
                className={cn("h-5 w-5", isActive && "stroke-[2.5px]")}
              />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
