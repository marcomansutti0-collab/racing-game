import {
  tableFeatures,
  createColumnHelper,
  columnVisibilityFeature,
  columnFilteringFeature,
  createFilteredRowModel,
  rowPaginationFeature,
  createPaginatedRowModel,
  rowSortingFeature,
  createSortedRowModel,
  type Row,
} from "@tanstack/react-table";
import { type RecordRow } from "./index";

export const features = tableFeatures({
  columnVisibilityFeature,
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
});

// Filtro "uguale a": '' o undefined = nessun filtro
const equalsFilterFn = (
  row: Row<typeof features, RecordRow>,
  columnId: string,
  filterValue: string,
) => !filterValue || row.getValue<string>(columnId) === filterValue;

const columnHelper = createColumnHelper<typeof features, RecordRow>();

export const recordColumns = columnHelper.columns([
  columnHelper.accessor("rank", {
    header: "#",
    cell: (info) => (
      <span className="font-mono font-bold text-gray-400">
        {info.getValue()}
      </span>
    ),
    enableColumnFilter: false,
  }),
  columnHelper.accessor("pilot", {
    header: "Pilot",
    cell: (info) => (
      <span className="font-medium text-white">{info.getValue()}</span>
    ),
    enableColumnFilter: false,
  }),
  columnHelper.accessor("track", {
    header: "Track",
    cell: (info) => <span className="text-gray-200">{info.getValue()}</span>,
    enableColumnFilter: true,
    filterFn: equalsFilterFn,
  }),
  columnHelper.accessor("timeMs", {
    header: "Time",
    // il viola evidenzia il giro più veloce di ogni pista
    cell: ({ row }) => (
      <span
        className={`font-mono font-bold ${
          row.original.isTrackBest ? "text-violet-500" : "text-white"
        }`}
      >
        {row.original.timeLabel}
      </span>
    ),
    enableColumnFilter: false,
  }),
  columnHelper.accessor("date", {
    header: "Date",
    cell: (info) => (
      <span className="text-gray-400">
        {new Date(info.getValue()).toLocaleString("it-IT", {
          timeZone: "Europe/Rome",
        })}
      </span>
    ),
    enableColumnFilter: false,
  }),
]);
