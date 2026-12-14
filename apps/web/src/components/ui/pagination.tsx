import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  ariaLabel: string;
  previousLabel: string;
  nextLabel: string;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  ariaLabel,
  previousLabel,
  nextLabel,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <nav aria-label={ariaLabel} className={cn("flex items-center justify-center gap-1.5", className)}>
      <Button
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange?.(currentPage - 1)}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>{previousLabel}</span>
      </Button>

      <ul className="flex items-center gap-1">
        {pages.map((page) => (
          <li key={page}>
            <Button
              variant={page === currentPage ? "default" : "outline"}
              size="sm"
              aria-current={page === currentPage ? "page" : undefined}
              onClick={() => onPageChange?.(page)}
            >
              {page}
            </Button>
          </li>
        ))}
      </ul>

      <Button
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange?.(currentPage + 1)}
      >
        <span>{nextLabel}</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </nav>
  );
}
