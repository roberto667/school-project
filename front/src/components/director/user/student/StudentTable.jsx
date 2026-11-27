// Busca e apresenta os alunos cadastrados para a gestão do diretor.
import { useEffect, useMemo, useState, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { getStudentsPaginated, searchStudentsPaginated } from "../../../../Services/studentService";
import DataTable from "../../DataTable";

export default function StudentTable() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(1); // 1-indexed para UI
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState("asc");

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Backend usa page 0-indexed, frontend usa 1-indexed
      const backendPage = page - 1;

      let data;
      if (searchQuery.trim()) {
        data = await searchStudentsPaginated(searchQuery.trim(), backendPage, pageSize, sortBy, sortDir);
      } else {
        data = await getStudentsPaginated(backendPage, pageSize, sortBy, sortDir);
      }

      // Backend retorna Page { content, totalElements, totalPages, number, size }
      if (data && data.content) {
        setStudents(data.content);
        setTotalElements(data.totalElements);
      } else if (Array.isArray(data)) {
        // Fallback para compatibilidade
        setStudents(data);
        setTotalElements(data.length);
      } else {
        throw new Error("Resposta da API inválida.");
      }
    } catch (err) {
      setError(err.message || "Erro ao carregar alunos.");
      setStudents([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchQuery, sortBy, sortDir]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const columns = useMemo(
    () => [
      {
        key: "matricula",
        header: "Matrícula",
        accessor: (student) => student.matricula,
      },
      {
        key: "firstName",
        header: "Nome",
        accessor: (student) => student.user?.firstName,
      },
      {
        key: "lastName",
        header: "Sobrenome",
        accessor: (student) => student.user?.lastName,
      },
      {
        key: "email",
        header: "E-mail",
        accessor: (student) => student.user?.email,
      },
    ],
    [],
  );

  const handleSearchChange = (query) => {
    setSearchQuery(query);
    setPage(1); // Reset para primeira página ao buscar
  };

  const handleSortChange = (key) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  return (
    <div className="flex w-full max-w-5xl flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={loadStudents}
          disabled={loading}
          className="
            flex cursor-pointer items-center gap-2
            rounded-lg bg-blue-600 px-4 py-2
            font-medium text-white transition
            hover:bg-blue-700
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          Atualizar lista
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3"
        >
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <DataTable
        title="Alunos cadastrados"
        columns={columns}
        data={students}
        loading={loading}
        serverPagination={true}
        totalElements={totalElements}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onSearchChange={handleSearchChange}
        onSortChange={handleSortChange}
        sortBy={sortBy}
        sortDir={sortDir}
      />
    </div>
  );
}
