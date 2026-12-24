import { ChevronLeft, ChevronRight } from "lucide-react";

import "./Pagination.scss";

interface PaginationProps {
  page: number;
  count: number;
  pageSize?: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, count, pageSize = 9, onChange }: PaginationProps) {
  const total = Math.ceil(count / pageSize);

  if (total <= 1) return null;

  const goTo = (next: number) => {
    onChange(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <nav className="pagination" aria-label="Pages">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>

      <span aria-current="page">
        Page {page} of {total}
      </span>

      <button
        type="button"
        aria-label="Next page"
        disabled={page >= total}
        onClick={() => goTo(page + 1)}
      >
        <ChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}
