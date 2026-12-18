import React, { useState, useEffect } from "react";
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/16/solid";
import { type PaginationState } from "@tanstack/react-table";

type Props = {
  pagination: PaginationState;
  pageCount: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  onFirstPage: () => void;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onLastPage: () => void;
  onPageSizeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onPageChange: (pageIndex: number) => void;
};

export default function LogsTablePagination({
  pagination,
  pageCount,
  canPreviousPage,
  canNextPage,
  onFirstPage,
  onPreviousPage,
  onNextPage,
  onLastPage,
  onPageSizeChange,
  onPageChange,
}: Props) {
  const [inputVal, setInputVal] = useState<string | number>(
    pagination.pageIndex + 1,
  );

  useEffect(() => {
    setInputVal(pagination.pageIndex + 1);
  }, [pagination.pageIndex]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputVal(val);

    const page = Number(val);
    if (!isNaN(page) && page >= 1 && page <= pageCount) {
      onPageChange(page - 1);
    }
  };

  const handleBlur = () => {
    const page = Number(inputVal);
    if (isNaN(page) || page < 1 || page > pageCount) {
      setInputVal(pagination.pageIndex + 1);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3 text-xs text-gray-400">
      <div className="flex items-center gap-x-2">
        <span>Rows per page:</span>
        <select
          value={pagination.pageSize}
          onChange={onPageSizeChange}
          className="rounded bg-zinc-700 px-2 py-1 text-white outline-none cursor-pointer"
        >
          {[10, 15, 25, 50].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-x-1">
        <div className="flex items-center gap-x-3">
          <div className="flex items-center gap-x-1">
            <button
              type="button"
              onClick={onFirstPage}
              disabled={!canPreviousPage}
              className="rounded bg-zinc-700 px-2.5 py-1 text-white hover:bg-zinc-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronDoubleLeftIcon className="size-4" />
            </button>

            <button
              type="button"
              onClick={onPreviousPage}
              disabled={!canPreviousPage}
              className="rounded bg-zinc-700 px-2.5 py-1 text-white hover:bg-zinc-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
          </div>

          <span className="flex items-center gap-x-1">
            Page{" "}
            <input
              type="text"
              inputMode="numeric"
              value={inputVal}
              onChange={handleChange}
              onBlur={handleBlur}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                }
              }}
              className="w-15 rounded bg-zinc-700 py-0.5 text-center font-bold text-white border border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />{" "}
            of <strong className="text-white">{pageCount}</strong>
          </span>

          <div className="flex items-center gap-x-1">
            <button
              type="button"
              onClick={onNextPage}
              disabled={!canNextPage}
              className="rounded bg-zinc-700 px-2.5 py-1 text-white hover:bg-zinc-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronRightIcon className="size-4" />
            </button>

            <button
              type="button"
              onClick={onLastPage}
              disabled={!canNextPage}
              className="rounded bg-zinc-700 px-2.5 py-1 text-white hover:bg-zinc-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronDoubleRightIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
