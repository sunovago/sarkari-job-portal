import { AlertTriangle, FileX2, Inbox, Loader2, WifiOff } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingState({ message }: { message: string }) {
  return (
    <div
      className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-muted-foreground"
      role="status"
    >
      <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

export function SectionSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx}>
          <CardHeader className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-card/60 px-6 py-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <p className="text-sm font-semibold text-foreground sm:text-base">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  action,
}: {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <Card className="mx-auto max-w-lg border-destructive/40">
      <CardHeader>
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <CardTitle>{title}</CardTitle>
        </div>
        <CardDescription className="leading-relaxed">{description}</CardDescription>
      </CardHeader>
      {action || (onRetry && retryLabel) ? (
        <CardContent>
          {action ?? (
            <Button variant="outline" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
        </CardContent>
      ) : null}
    </Card>
  );
}

export function OfflineState({
  title,
  description,
  retryLabel,
  onRetry,
}: {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="mx-auto max-w-lg border-amber-500/40">
      <CardHeader>
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
          <CardTitle>{title}</CardTitle>
        </div>
        <CardDescription className="leading-relaxed">{description}</CardDescription>
      </CardHeader>
      {onRetry && retryLabel ? (
        <CardContent>
          <Button variant="outline" onClick={onRetry}>
            {retryLabel}
          </Button>
        </CardContent>
      ) : null}
    </Card>
  );
}

export function NotFoundState({
  title,
  description,
  homeLabel,
  homeHref,
}: {
  title: string;
  description: string;
  homeLabel: string;
  homeHref: string;
}) {
  return (
    <div className="container flex min-h-[55vh] flex-col items-center justify-center gap-4 py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <FileX2 className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
      <Link href={homeHref}>
        <Button>{homeLabel}</Button>
      </Link>
    </div>
  );
}
