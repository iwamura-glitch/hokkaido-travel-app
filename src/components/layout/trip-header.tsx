import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface TripHeaderProps {
  title: string;
  backHref?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function TripHeader({
  title,
  backHref = "/trips",
  actions,
  className,
}: TripHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur-sm",
        className
      )}
    >
      <Link
        href={backHref}
        className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="戻る"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>
      <h1 className="flex-1 truncate text-base font-semibold">{title}</h1>
      {actions && <div className="flex items-center gap-1">{actions}</div>}
    </header>
  );
}
