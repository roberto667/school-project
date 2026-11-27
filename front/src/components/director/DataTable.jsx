// Tabela reutilizável com busca, ordenação e paginação local ou controlada pela API.
import { useMemo, useState, useEffect } from "react";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react";

export default function DataTable({
  title,
  columns,
  data = [],
  loading = false,
  // Props para paginação server-side (opcionais)
  serverPagination = false,
  totalElements = 0,
  page = 1,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  onSearchChange,
  onSortChange,
  sortBy = "id",
  sortDir = "asc",
}) {
  // Estado local para paginação client-side (usado quando serverPagination=false)
  const [localSearch, setLocalSearch] = useState("");
  const [localSortKey, setLocalSortKey] = useState(null);
  const [localSortDirection, setLocalSortDirection] = useState("asc");
  const [localPage, setLocalPage] = useState(1);
  const [localPageSize, setLocalPageSize] = useState(5);

  // Usa estado server-side se habilitado, senão local
  const search = serverPagination ? "" : localSearch;
  const sortKey = serverPagination ? null : localSortKey;
  const sortDirection = serverPagination ? "asc" : localSortDirection;
  const currentPage = serverPagination ? page : localPage;
  const currentPageSize = serverPagination ? pageSize : localPageSize;
  const totalPages = serverPagination
    ? Math.max(1, Math.ceil(totalElements / pageSize))
    : Math.max(1, Math.ceil(filteredData.length / currentPageSize));

  // Filtra e ordena localmente apenas se NÃO for server-side
  const filteredData = useMemo(() => {
    if (serverPagination) return data; // Dados já vêm filtrados/ordenados do servidor

    const searchLower = localSearch.toLowerCase();

    const filtered = data.filter((item) =>
      columns.some((column) => {
        const value = column.accessor(item);
        return String(value ?? "")
          .toLowerCase()
          .includes(searchLower);
      }),
    );

    const effectiveSortKey = localSortKey;
    const effectiveSortDirection = localSortDirection;

    if (effectiveSortKey) {
      const column = columns.find((column) => column.key === effectiveSortKey);

      if (column) {
        filtered.sort((a, b) => {
          const valueA = String(column.accessor(a) ?? "");
          const valueB = String(column.accessor(b) ?? "");

          const result = valueA.localeCompare(valueB, "pt-BR", {
            numeric: true,
          });

          return effectiveSortDirection === "asc" ? result : -result;
        });
      }
    }

    return filtered;
  }, [data, columns, localSearch, localSortKey, localSortDirection, serverPagination]);

  // Dados da página atual
  const paginatedData = serverPagination
    ? data
    : filteredData.slice(
        (currentPage - 1) * currentPageSize,
        currentPage * currentPageSize,
      );

  function handleSort(key) {
    if (serverPagination) {
      onSortChange?.(key);
    } else {
      if (localSortKey === key) {
        setLocalSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setLocalSortKey(key);
        setLocalSortDirection("asc");
      }
    }
  }

  function handleSearchChange(value) {
    if (serverPagination) {
      onSearchChange?.(value);
    } else {
      setLocalSearch(value);
      setLocalPage(1);
    }
  }

  function handlePageChange(newPage) {
    if (serverPagination) {
      onPageChange?.(newPage);
    } else {
      setLocalPage(newPage);
    }
  }

  function handlePageSizeChange(newSize) {
    if (serverPagination) {
      onPageSizeChange?.(newSize);
    } else {
      setLocalPageSize(newSize);
      setLocalPage(1);
    }
  }

  // Reset local page when data changes (for client-side mode)
  useEffect(() => {
    if (!serverPagination) {
      setLocalPage(1);
    }
  }, [data.length, serverPagination]);

  return (
    <div className="w-full max-w-5xl rounded-2xl bg-white p-6 shadow-lg">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <p className="text-sm text-gray-500">
            {serverPagination
              ? `${totalElements} registro(s) total`
              : `${filteredData.length} registro(s) encontrado(s)`
            }
          </p>
        </div>

        <div className="relative w-full max-w-xs">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={serverPagination ? "" : localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Pesquisar..."
            className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 text-gray-900 outline-none focus:border-blue-500"
            disabled={serverPagination && !onSearchChange}
          />
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-gray-100">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-4 py-3 text-sm font-semibold text-gray-700"
                >
                  <button
                    type="button"
                    onClick={() => handleSort(column.key)}
                    className="flex cursor-pointer items-center gap-2"
                    disabled={serverPagination && !onSortChange}
                  >
                    {column.header}
                    <ArrowUpDown size={14} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  Carregando registros...
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-gray-500"
                >
                  Nenhum registro encontrado.
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr
                  key={item.id ?? item.matricula ?? index}
                  className="border-b border-gray-100 transition hover:bg-gray-50"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-4 py-3 text-sm text-gray-700"
                    >
                      {column.accessor(item) ?? "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <select
          value={currentPageSize}
          onChange={(e) => handlePageSizeChange(Number(e.target.value))}
          className="rounded-lg border border-gray-300 p-2 text-sm text-gray-700"
          disabled={serverPagination && !onPageSizeChange}
        >
          <option value={5}>5 por página</option>
          <option value={10}>10 por página</option>
          <option value={20}>20 por página</option>
        </select>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={currentPage === 1 || (serverPagination && !onPageChange)}
            onClick={() => handlePageChange(currentPage - 1)}
            className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>

          <span className="text-sm text-gray-600">
            {currentPage} de {totalPages}
          </span>

          <button
            type="button"
            disabled={currentPage === totalPages || (serverPagination && !onPageChange)}
            onClick={() => handlePageChange(currentPage + 1)}
            className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
