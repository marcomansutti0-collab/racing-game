"use client";

import { useState } from "react";
import {
  useTable,
  type PaginationState,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import { features, recordColumns } from "./columns";
import RecordsTableHeader from "./RecordsTableHeader";
import RecordsTableBody from "./RecordsTableBody";
import LogsTablePagination from "./RecordsTablePagination";

export type RecordRow = {
  rank: number;
  pilot: string;
  track: string;
  timeMs: number;
  timeLabel: string;
  date: string;
  isTrackBest: boolean;
};

type Props = {
  rows: RecordRow[];
  tracks: string[];
};

export default function RecordsTable({ rows, tracks }: Props) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 15,
  });
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useTable({
    features,
    columns: recordColumns,
    data: rows,
    state: { pagination, columnFilters },
    onPaginationChange: setPagination,
    onColumnFiltersChange: (updater) => {
      setColumnFilters(updater);
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
  });

  const handlePagination = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const newPageSize = Number(e.target.value);
		setPagination((prev) => {
			const maxPageIndex = Math.max(0, Math.ceil(rows.length / newPageSize) - 1);
			return {
				pageSize: newPageSize,
				pageIndex: Math.min(prev.pageIndex, maxPageIndex),
			};
		});
	};

  const trackColumn = table.getColumn("track");

  return (
    <div>
      <div className="mb-4 flex items-center gap-x-2 text-xs text-gray-400">
        <label className="flex items-center gap-x-2">
          Track:
          <select
            value={(trackColumn?.getFilterValue() as string) ?? ""}
            onChange={(e) => trackColumn?.setFilterValue(e.target.value || undefined)}
            className="rounded bg-zinc-700 px-2 py-1 text-white outline-none cursor-pointer"
          >
            <option value="">All tracks</option>
            {tracks.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-lg">
        <table className="min-w-full divide-y divide-gray-700 rounded-lg">
          <RecordsTableHeader table={table} />
          <RecordsTableBody table={table} />
        </table>
      </div>

      <LogsTablePagination
							pagination={pagination}
							pageCount={table.getPageCount()}
							canPreviousPage={table.getCanPreviousPage()}
							canNextPage={table.getCanNextPage()}
							onFirstPage={() => table.firstPage()}
							onPreviousPage={() => table.previousPage()}
							onNextPage={() => table.nextPage()}
							onLastPage={() => table.lastPage()}
							onPageSizeChange={handlePagination}
							onPageChange={(pageIndex) => setPagination((prev) => ({ ...prev, pageIndex }))}
						/>
    </div>
  );
}
