// Exibe, edita e exclui períodos acadêmicos, mantendo dados sincronizados com a API.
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
  getAcademicPeriodsPaginated,
  searchAcademicPeriodsPaginated,
  updateAcademicPeriod,
  deleteAcademicPeriod,
} from "../../../Services/academicPeriodService";

export default function AcademicPeriodTable() {
  const [periods, setPeriods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", number: "" });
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
        data = await searchAcademicPeriodsPaginated(
          searchQuery.trim(),
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      } else {
        data = await getAcademicPeriodsPaginated(
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      }

      if (data && data.content) {
        setPeriods(data.content);
        setTotalElements(data.totalElements);
      } else if (Array.isArray(data)) {
        setPeriods(data);
        setTotalElements(data.length);
      } else {
        throw new Error("Resposta da API inválida.");
      }
    } catch (err) {
      setError(err.message || "Erro ao carregar os períodos.");
      setPeriods([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchQuery, sortBy, sortDir]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function startEditing(period) {
    setError("");
    setFeedback("");

    setEditingId(period.id);

    setEditForm({
      name: period.name,
      number: period.number,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditForm({ name: "", number: "" });
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSave(id) {
    const nome = editForm.name.trim();
    if (!nome) {
      setError("Informe o nome do período.");
      return;
    }

    const num = Number(editForm.number);
    if (!Number.isInteger(num) || num <= 0) {
      setError("Informe um número válido.");
      return;
    }

    setSavingId(id);
    setError("");
    setFeedback("");

    try {
      const updated = await updateAcademicPeriod(id, nome, num);
      setPeriods((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      setEditingId(null);
      setFeedback("Período atualizado com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao atualizar o período.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(period) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o período "${period.name}" (nº ${period.number})?`,
    );
    if (!confirmed) return;

    setDeletingId(period.id);
    setError("");
    setFeedback("");

    try {
      await deleteAcademicPeriod(period.id);
      setPeriods((prev) => prev.filter((item) => item.id !== period.id));
      if (editingId === period.id) cancelEditing();
      setFeedback("Período excluído com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao excluir o período.");
    } finally {
      setDeletingId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));

  return (
    <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-lg">
      {/* CABEÇALHO */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Períodos acadêmicos
          </h2>
          <p className="text-sm text-gray-500">
            {totalElements} período(s) total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* BUSCA */}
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
              placeholder="Pesquisar por nome ou número..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-gray-900 outline-none focus:border-blue-500 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Atualizar
          </button>
        </div>
      </div>

      {/* ERRO */}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* FEEDBACK */}
      {feedback && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3">
          <p className="text-sm text-green-700">{feedback}</p>
        </div>
      )}

      {/* TABELA */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-100">
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                ID
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Nome
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Número (ordem)
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  Carregando períodos...
                </td>
              </tr>
            ) : periods.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  Nenhum período cadastrado.
                </td>
              </tr>
            ) : (
              periods.map((period) => {
                const editing = editingId === period.id;
                const saving = savingId === period.id;
                const deleting = deletingId === period.id;

                return (
                  <tr
                    key={period.id}
                    className="border-b border-gray-100 transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {period.id}
                    </td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <input
                          type="text"
                          name="name"
                          value={editForm.name}
                          onChange={handleEditChange}
                          disabled={saving}
                          className="w-full max-w-xs rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-700">
                          {period.name}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <input
                          type="number"
                          name="number"
                          value={editForm.number}
                          onChange={handleEditChange}
                          disabled={saving}
                          min="1"
                          className="w-24 rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        />
                      ) : (
                        <span className="text-sm text-gray-700">
                          {period.number}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {editing ? (
                          <>
                            <button
                              onClick={() => handleSave(period.id)}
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
                              onClick={() => startEditing(period)}
                              disabled={deletingId !== null}
                              title="Alterar"
                              className="cursor-pointer rounded-lg bg-blue-600 p-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(period)}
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

      {/* PAGINAÇÃO */}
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
