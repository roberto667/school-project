// Exibe, edita e exclui atribuições de ensino, mantendo dados sincronizados com a API.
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
  getTeachingAssignmentsPaginated,
  searchTeachingAssignmentsPaginated,
  deleteTeachingAssignment,
  updateTeachingAssignment,
} from "../../../Services/teachingAssignmentService";

import { getTeachers } from "../../../Services/teacherService";
import { getClassrooms } from "../../../Services/classroomService";
import { getSubjects } from "../../../Services/subjectService";

export default function TeachingAssignmentTable() {
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    teacherId: "",
    classroomId: "",
    subjectId: "",
  });
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Paginação e busca
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState("asc");

  // Carrega dados para dropdowns (usam endpoints /all)
  const loadDropdownData = useCallback(async () => {
    try {
      const [teachersData, classroomsData, subjectsData] = await Promise.all([
        getTeachers(),
        getClassrooms(),
        getSubjects(),
      ]);
      if (Array.isArray(teachersData)) setTeachers(teachersData);
      if (Array.isArray(classroomsData)) setClassrooms(classroomsData);
      if (Array.isArray(subjectsData)) setSubjects(subjectsData);
    } catch (err) {
      console.error("Erro ao carregar dados para dropdowns:", err);
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    setFeedback("");
    try {
      const backendPage = page - 1;
      let data;
      if (searchQuery.trim()) {
        data = await searchTeachingAssignmentsPaginated(
          searchQuery.trim(),
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      } else {
        data = await getTeachingAssignmentsPaginated(
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      }
      if (data && data.content) {
        setAssignments(data.content);
        setTotalElements(data.totalElements);
      } else if (Array.isArray(data)) {
        setAssignments(data);
        setTotalElements(data.length);
      } else {
        throw new Error("Resposta da API inválida.");
      }
    } catch (err) {
      setError(err.message || "Erro ao carregar as atribuições.");
      setAssignments([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchQuery, sortBy, sortDir]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  useEffect(() => {
    loadDropdownData();
  }, [loadDropdownData]);

  function formatTeacher(teacher) {
    if (!teacher || !teacher.user) return "Professor não encontrado";
    return `${teacher.user.firstName} ${teacher.user.lastName}`;
  }

  function formatClassroom(classroom) {
    if (!classroom) return "Turma não encontrada";
    const grade = classroom.schoolGrade
      ? `${classroom.schoolGrade.grau} - ${classroom.schoolGrade.ano}º ano`
      : "Sem ano escolar";
    return `${classroom.name} (${grade})`;
  }

  function startEditing(assignment) {
    setError("");
    setFeedback("");
    setEditingId(assignment.id);
    setEditForm({
      teacherId: assignment.teacher?.id?.toString() || "",
      classroomId: assignment.classroom?.id?.toString() || "",
      subjectId: assignment.subject?.id?.toString() || "",
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditForm({ teacherId: "", classroomId: "", subjectId: "" });
  }

  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSave(id) {
    if (!editForm.teacherId) {
      setError("Selecione um professor.");
      return;
    }
    if (!editForm.classroomId) {
      setError("Selecione uma turma.");
      return;
    }
    if (!editForm.subjectId) {
      setError("Selecione uma matéria.");
      return;
    }

    setSavingId(id);
    setError("");
    setFeedback("");
    try {
      const updated = await updateTeachingAssignment(
        id,
        editForm.teacherId,
        editForm.classroomId,
        editForm.subjectId,
      );
      setAssignments((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      setEditingId(null);
      setFeedback("Atribuição atualizada com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao atualizar a atribuição.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(assignment) {
    const teacherName = assignment.teacher
      ? formatTeacher(assignment.teacher)
      : "Professor";
    const classroomName = assignment.classroom
      ? formatClassroom(assignment.classroom)
      : "Turma";
    const subjectName = assignment.subject?.nome || "Matéria";

    const confirmed = window.confirm(
      `Deseja realmente excluir a atribuição: ${teacherName} → ${classroomName} → ${subjectName}?`,
    );
    if (!confirmed) return;

    setDeletingId(assignment.id);
    setError("");
    setFeedback("");
    try {
      await deleteTeachingAssignment(assignment.id);
      setAssignments((prev) =>
        prev.filter((item) => item.id !== assignment.id),
      );
      if (editingId === assignment.id) cancelEditing();
      setFeedback("Atribuição excluída com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao excluir a atribuição.");
    } finally {
      setDeletingId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));

  return (
    <div className="w-full max-w-6xl rounded-2xl bg-white p-6 shadow-lg">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            Atribuições de ensino (Professor → Turma → Matéria)
          </h2>
          <p className="text-sm text-gray-500">
            {totalElements} atribuição(ões) total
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
              placeholder="Pesquisar por professor, turma ou matéria..."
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
                Professor
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Turma
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Matéria
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Carregando atribuições...
                </td>
              </tr>
            ) : assignments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  Nenhuma atribuição cadastrada.
                </td>
              </tr>
            ) : (
              assignments.map((assignment) => {
                const editing = editingId === assignment.id;
                const saving = savingId === assignment.id;
                const deleting = deletingId === assignment.id;
                return (
                  <tr
                    key={assignment.id}
                    className="border-b border-gray-100 transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {assignment.id}
                    </td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <select
                          name="teacherId"
                          value={editForm.teacherId}
                          onChange={handleEditChange}
                          disabled={saving}
                          className="rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="">Selecione</option>
                          {teachers.map((teacher) => (
                            <option key={teacher.id} value={teacher.id}>
                              {formatTeacher(teacher)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-sm font-medium text-gray-700">
                          {assignment.teacher
                            ? formatTeacher(assignment.teacher)
                            : "Não informado"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <select
                          name="classroomId"
                          value={editForm.classroomId}
                          onChange={handleEditChange}
                          disabled={saving}
                          className="rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="">Selecione</option>
                          {classrooms.map((classroom) => (
                            <option key={classroom.id} value={classroom.id}>
                              {formatClassroom(classroom)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-sm text-gray-700">
                          {assignment.classroom
                            ? formatClassroom(assignment.classroom)
                            : "Não informada"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing ? (
                        <select
                          name="subjectId"
                          value={editForm.subjectId}
                          onChange={handleEditChange}
                          disabled={saving}
                          className="rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="">Selecione</option>
                          {subjects.map((subject) => (
                            <option key={subject.id} value={subject.id}>
                              {subject.nome}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-sm text-gray-700">
                          {assignment.subject?.nome || "Não informada"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {editing ? (
                          <>
                            <button
                              onClick={() => handleSave(assignment.id)}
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
                              onClick={() => startEditing(assignment)}
                              disabled={deletingId !== null}
                              title="Alterar"
                              className="cursor-pointer rounded-lg bg-blue-600 p-2 text-white transition hover:bg-blue-700 disabled:opacity-50"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(assignment)}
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
