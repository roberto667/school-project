// Lista matrículas e permite alterar seus dados ou removê-las pela API.
import { useCallback, useEffect, useState } from "react";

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
  getEnrollmentsPaginated,
  searchEnrollmentsPaginated,
  getStudentsForEnrollment,
  getClassroomsForEnrollment,
  updateEnrollment,
  deleteEnrollment,
} from "../../../Services/enrollmentService";

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Ativa" },
  { value: "APPROVED", label: "Aprovada" },
  { value: "FAILED", label: "Reprovada" },
  { value: "TRANSFERRED", label: "Transferida" },
  { value: "CANCELLED", label: "Cancelada" },
];

const STATUS_STYLES = {
  ACTIVE: "bg-blue-100 text-blue-700",
  APPROVED: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
  TRANSFERRED: "bg-orange-100 text-orange-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

function getStudentName(student) {
  return (
    student?.user?.name ||
    student?.user?.nome ||
    student?.name ||
    student?.nome ||
    `Aluno ${student?.matricula || student?.id || ""}`
  );
}

function getClassroomName(classroom) {
  if (!classroom) return "Turma não identificada";

  const grade = classroom.schoolGrade;

  const gradeName = grade
    ? `${grade.grau || grade.grade || ""} ${grade.ano || ""}`.trim()
    : "";

  return [
    classroom.name || classroom.nome || `Turma ${classroom.id}`,
    gradeName,
    classroom.academicYear ? `Ano letivo ${classroom.academicYear}` : "",
  ]
    .filter(Boolean)
    .join(" - ");
}

function getStatusLabel(status) {
  return (
    STATUS_OPTIONS.find((option) => option.value === status)?.label || status
  );
}

export default function EnrollmentTable({ setFeedback }) {
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [editStudentId, setEditStudentId] = useState("");
  const [editClassroomId, setEditClassroomId] = useState("");
  const [editStatus, setEditStatus] = useState("ACTIVE");

  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Paginação e busca
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState("asc");

  const loadStudentsAndClassrooms = useCallback(async () => {
    try {
      const [studentsData, classroomsData] = await Promise.all([
        getStudentsForEnrollment(),
        getClassroomsForEnrollment(),
      ]);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setClassrooms(Array.isArray(classroomsData) ? classroomsData : []);
    } catch (err) {
      console.error("Erro ao carregar alunos/turmas:", err);
    }
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const backendPage = page - 1;
      let data;
      if (searchQuery.trim()) {
        data = await searchEnrollmentsPaginated(
          searchQuery.trim(),
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      } else {
        data = await getEnrollmentsPaginated(
          backendPage,
          pageSize,
          sortBy,
          sortDir,
        );
      }

      if (data && data.content) {
        setEnrollments(data.content);
        setTotalElements(data.totalElements);
      } else if (Array.isArray(data)) {
        setEnrollments(data);
        setTotalElements(data.length);
      } else {
        throw new Error("Resposta da API inválida.");
      }
    } catch (err) {
      setError(err.message || "Erro ao carregar matrículas.");
      setEnrollments([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, searchQuery, sortBy, sortDir]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  useEffect(() => {
    loadStudentsAndClassrooms();
  }, [loadStudentsAndClassrooms]);

  function startEditing(enrollment) {
    setEditingId(enrollment.id);
    setEditStudentId(String(enrollment.student?.id || ""));
    setEditClassroomId(String(enrollment.classroom?.id || ""));
    setEditStatus(enrollment.status || "ACTIVE");
    setError("");
  }

  function cancelEditing() {
    setEditingId(null);
    setEditStudentId("");
    setEditClassroomId("");
    setEditStatus("ACTIVE");
  }

  async function handleSave(id) {
    if (!editStudentId || !editClassroomId || !editStatus) {
      setError("Preencha todos os campos da matrícula.");
      return;
    }

    try {
      setSavingId(id);
      setError("");

      const updated = await updateEnrollment(id, {
        studentId: editStudentId,
        classroomId: editClassroomId,
        status: editStatus,
      });

      setEnrollments((previous) =>
        previous.map((item) => (item.id === id ? updated : item)),
      );

      cancelEditing();
      setFeedback?.("Matrícula atualizada com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao atualizar matrícula.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(enrollment) {
    const studentName = getStudentName(enrollment.student);

    const confirmed = window.confirm(
      `Deseja realmente excluir a matrícula de ${studentName}? Esta operação removerá o registro permanentemente.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(enrollment.id);
      setError("");

      await deleteEnrollment(enrollment.id);

      setEnrollments((previous) =>
        previous.filter((item) => item.id !== enrollment.id),
      );

      if (editingId === enrollment.id) {
        cancelEditing();
      }

      setFeedback?.("Matrícula excluída com sucesso!");
    } catch (err) {
      setError(err.message || "Erro ao excluir matrícula.");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex w-full justify-center py-12 text-gray-500">
        Carregando matrículas...
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(totalElements / pageSize));

  return (
    <section className="w-full max-w-6xl rounded-2xl bg-white p-5 shadow-lg sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Matrículas</h2>
          <p className="text-sm text-gray-500">
            {totalElements} registro(s) total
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
              placeholder="Pesquisar..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-gray-900 outline-none focus:border-blue-500 text-sm"
            />
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} /> Atualizar
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {enrollments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center text-gray-500">
          Nenhuma matrícula cadastrada.
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <th className="p-3">ID</th>
                <th className="p-3">Aluno</th>
                <th className="p-3">Turma</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {enrollments.map((enrollment) => {
                const isEditing = editingId === enrollment.id;
                return (
                  <tr
                    key={enrollment.id}
                    className="border-b border-gray-100 transition hover:bg-gray-50"
                  >
                    <td className="p-3 font-medium text-gray-700">
                      {enrollment.id}
                    </td>
                    <td className="p-3">
                      {isEditing ? (
                        <select
                          value={editStudentId}
                          onChange={(e) => setEditStudentId(e.target.value)}
                          className="w-full min-w-48 rounded-lg border border-gray-300 p-2 outline-none focus:border-blue-500"
                        >
                          <option value="">Selecione o aluno</option>
                          {students.map((student) => (
                            <option key={student.id} value={student.id}>
                              {getStudentName(student)}{" "}
                              {student.matricula
                                ? ` - ${student.matricula}`
                                : ""}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div>
                          <p className="font-medium text-gray-800">
                            {getStudentName(enrollment.student)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Matrícula: {enrollment.student?.matricula || "—"}
                          </p>
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      {isEditing ? (
                        <select
                          value={editClassroomId}
                          onChange={(e) => setEditClassroomId(e.target.value)}
                          className="w-full min-w-48 rounded-lg border border-gray-300 p-2 outline-none focus:border-blue-500"
                        >
                          <option value="">Selecione a turma</option>
                          {classrooms.map((classroom) => (
                            <option key={classroom.id} value={classroom.id}>
                              {getClassroomName(classroom)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-gray-700">
                          {getClassroomName(enrollment.classroom)}
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      {isEditing ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="w-full min-w-32 rounded-lg border border-gray-300 p-2 outline-none focus:border-blue-500"
                        >
                          {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[enrollment.status] || "bg-gray-100 text-gray-700"}`}
                        >
                          {getStatusLabel(enrollment.status)}
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSave(enrollment.id)}
                              disabled={savingId === enrollment.id}
                              title="Salvar alterações"
                              className="rounded-lg bg-green-100 p-2 text-green-700 transition hover:bg-green-200 disabled:opacity-50"
                            >
                              <Check size={17} />
                            </button>
                            <button
                              onClick={cancelEditing}
                              disabled={savingId === enrollment.id}
                              title="Cancelar edição"
                              className="rounded-lg bg-gray-100 p-2 text-gray-600 transition hover:bg-gray-200"
                            >
                              <X size={17} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditing(enrollment)}
                              title="Alterar matrícula"
                              className="rounded-lg bg-blue-100 p-2 text-blue-700 transition hover:bg-blue-200"
                            >
                              <Pencil size={17} />
                            </button>
                            <button
                              onClick={() => handleDelete(enrollment)}
                              disabled={deletingId === enrollment.id}
                              title="Excluir matrícula"
                              className="rounded-lg bg-red-100 p-2 text-red-700 transition hover:bg-red-200 disabled:opacity-50"
                            >
                              <Trash2 size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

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
    </section>
  );
}
