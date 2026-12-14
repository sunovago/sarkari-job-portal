"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Dictionary } from "@/i18n/get-dictionary";
import { Pagination } from "@/components/ui/pagination";

interface ExaminationPaginationProps {
  currentPage: number;
  totalPages: number;
  dict: Dictionary;
}

export function ExaminationPagination({
  currentPage,
  totalPages,
  dict,
}: ExaminationPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) {
    return null;
  }

  function handlePageChange(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      ariaLabel={dict.common.paginationLabel}
      previousLabel={dict.common.previousPage}
      nextLabel={dict.common.nextPage}
      onPageChange={handlePageChange}
      className="pt-4"
    />
  );
}
