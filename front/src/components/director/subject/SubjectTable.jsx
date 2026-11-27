// Lista, edita e remove matérias por meio dos serviços da API.
import { useEffect, useState, useCallback } from "react";
import {
  Pencil,
  Trash2,
  Check,
  X,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  getSubjectsPaginated,
  searchSubjectsPaginated,
  updateSubject,
  deleteSubject,
} from "../../../Services/subjectService";

export default function SubjectTable() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editNome, setEditNome] = useState("");

  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Paginação e busca
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState("asc");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    setFeedback("");
    try {
      const backendPage = page - 1;
      let data;
      if (searchQuery.trim()) {
        data = await searchSubjectsPaginated(
          searchQuery.trim(),
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      } else {
        data = await getSubjectsPaginated(
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      }
      if (data && data.content) {
        setSubjects(data.content);
        setTotalElements(data.totalElements);
      } else if (Array.isArray(data)) {
        setSubjects(data);
        setTotalElements(data.length);
      } else {
        throw new Error("Resposta da API inválida.");
      }
    } catch (err) {
      setError(err.message || "Erro ao carregar as matérias.");
      setSubjects([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchQuery, sortBy, sortDir]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function startEditing(subject) {
    setError("");
    setFeedback("");
    setEditingId(subject.id);
    setEditNome(subject.nome);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditNome("");
  }

  async function handleSave(id) {
    const nome = editNome.trim();
    if (!nome) {
      setError("Informe o nome da matéria.");
      return;
    }

    setSavingId(id);
    setError("");
    setFeedback("");
    try {
      const updated = await updateSubject(id, nome);
      setSubjects((prev) =>
        prev.map((subject) => (subject.id === id ? updated : subject)),
      );
      setEditingId(null);
      setEditNome("");
      setFeedback("Matéria atualizada com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao atualizar a matéria.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(subject) {
    const confirmed = window.confirm(
      `Deseja realmente excluir a matéria "${subject.nome}"?`,
    );
    if (!confirmed) return;

    setDeletingId(subject.id);
    setError("");
    setFeedback("");
    try {
      await deleteSubject(subject.id);
      setSubjects((prev) => prev.filter((item) => item.id !== subject.id));
      if (editingId === subject.id) cancelEditing();
      setFeedback("Matéria excluída com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao excluir a matéria.");
    } finally {
      setDeletingId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));

  return (
    <div className="w-full max-w-5xl rounded-2xl bg-white p-6 shadow-lg">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Matérias cadastradas
          </h2>
          <p className="text-sm text-gray-500">
            {totalElements} matéria(s) total
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Pesquisar por nome..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-gray-900 outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />{" "}
            Atualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
      {feedback && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3">
          <p className="text-sm text-green-700">{feedback}</p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-100">
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                ID
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Nome da matéria
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                  Carregando matérias...
                </td>
              </tr>
            ) : subjects.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma matéria cadastrada.
                </td>
              </tr>
            ) : (
              subjects.map((subject) => {
                const editing = editingId === subject.id;
                const saving = savingId === subject.id;
                const deleting = deletingId === subject.id;
                return (
                  <tr
                    key={subject.id}
                    className="border-b border-gray-100 transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {subject.id}
                    </td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <input
                          type="text"
                          value={editNome}
                          onChange={(e) => setEditNome(e.target.value)}
                          disabled={saving}
                          autoFocus
                          className="w-full max-w-md rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-sm text-gray-700">
                          {subject.nome}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {editing ? (
                          <>
                            <button
                              onClick={() => handleSave(subject.id)}
                              disabled={saving}
                              title="Salvar"
                              className="cursor-pointer rounded-lg bg-green-600 p-2 text-white transition hover:bg-green-700 disabled:opacity-50"
                            >
                              <Check size={18} />
                            </button>
                            <button
                              onClick={cancelEditing}
                              disabled={saving}
                              title="Cancelar"
                              className="cursor-pointer rounded-lg bg-gray-500 p-2 text-white transition hover:bg-gray-600 disabled:opacity-50"
                            >
                              <X size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditing(subject)}
                              disabled={deletingId !== null}
                              title="Alterar"
                              className="cursor-pointer rounded-lg bg-blue-600 p-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(subject)}
                              disabled={deleting || savingId !== null}
                              title="Excluir"
                              className="cursor-pointer rounded-lg bg-red-600 p-2 text-white transition hover:bg-red-700 disabled:opacity-50"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
          className="rounded-lg border border-gray-300 p-2 text-sm text-gray-700"
        >
          <option value={5}>5 por página</option>
          <option value={10}>10 por página</option>
          <option value={20}>20 por página</option>
        </select>
        <div className="flex items-center gap-3">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm text-gray-600">
            {page} de {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
