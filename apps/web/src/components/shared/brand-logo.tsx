import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("h-9 w-9 shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" fill="#1E3A8A" />
      <circle cx="16" cy="13" r="4.5" fill="#F97316" />
      <path
        d="M7 22.5C10.5 20.5 13.5 20.5 16 22C18.5 20.5 21.5 20.5 25 22.5V24.5C21.5 22.5 18.5 22.5 16 24C13.5 22.5 10.5 22.5 7 24.5V22.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M9 17.5C11.8 16.1 14 16.1 16 17.2C18 16.1 20.2 16.1 23 17.5V19.5C20.2 18.1 18 18.1 16 19.2C14 18.1 11.8 18.1 9 19.5V17.5Z"
        fill="#BFDBFE"
      />
    </svg>
  );
}

interface BrandLogoProps {
  href: string;
  name: string;
  tagline?: string;
  showTagline?: boolean;
}

export function BrandLogo({ href, name, tagline, showTagline = true }: BrandLogoProps) {
  return (
    <Link href={href} className="flex min-w-0 items-center gap-2.5 text-foreground no-underline">
      <BrandMark />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-base font-bold leading-tight sm:text-lg">{name}</span>
        {showTagline && tagline ? (
          <span className="hidden truncate text-xs text-muted-foreground sm:inline">{tagline}</span>
        ) : null}
      </span>
    </Link>
  );
}
