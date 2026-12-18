"use client";

import { type Table, flexRender } from "@tanstack/react-table";
import { ChevronUpIcon, ChevronDownIcon } from "@heroicons/react/16/solid";
import { type features } from "./columns";
import { type RecordRow } from "./index";

type Props = { table: Table<typeof features, RecordRow> };

export default function RecordsTableHeader({ table }: Props) {
  return (
    <thead className="bg-zinc-900/40">
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const sorted = header.column.getIsSorted();
            return (
              <th
                key={header.id}
                scope="col"
                className="px-6 py-3 text-left text-xs font-bold text-sky-400 uppercase tracking-wider"
              >
                <button
                  type="button"
                  className="flex items-center gap-1 uppercase cursor-pointer select-none hover:text-white transition-colors"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {sorted === "asc" && <ChevronUpIcon className="size-4" />}
                  {sorted === "desc" && <ChevronDownIcon className="size-4" />}
                </button>
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
}
