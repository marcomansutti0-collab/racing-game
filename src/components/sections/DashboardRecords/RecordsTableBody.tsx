"use client";

import { type Table, flexRender } from "@tanstack/react-table";
import { type features } from "./columns";
import { type RecordRow } from "./index";

type Props = { table: Table<typeof features, RecordRow> };

export default function RecordsTableBody({ table }: Props) {
  const rows = table.getRowModel().rows;

  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td
            colSpan={table.getVisibleLeafColumns().length}
            className="px-6 py-6 text-center text-sm text-gray-400"
          >
            Nessun tempo registrato. Completa un giro in pista per salvare il
            primo record!
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className="bg-zinc-900/40 divide-y divide-gray-700">
      {rows.map((row) => (
        <tr key={row.id}>
          {row.getVisibleCells().map((cell) => (
            <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm">
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
