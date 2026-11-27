// Matricula um aluno elegível em uma turma escolhida pelo diretor.
import { useEffect, useState } from "react";

import {
  createEnrollment,
  getClassroomsForEnrollment,
  getEligibleStudents,
} from "../../../Services/enrollmentService";

import { formStyle, inputStyle, labelStyle, buttonStyle } from "../formStyle";

function getStudentName(student) {
  return (
    student?.user?.name ||
    student?.user?.nome ||
    student?.name ||
    student?.nome ||
    `Aluno ${student?.matricula || student?.id}`
  );
}

function getClassroomName(classroom) {
  const grade = classroom.schoolGrade;

  const gradeName = grade
    ? `${grade.grau || ""} ${grade.ano || ""}`.trim()
    : "";

  return [
    classroom.name || `Turma ${classroom.id}`,
    gradeName,
    classroom.academicYear ? `Ano letivo ${classroom.academicYear}` : "",
  ]
    .filter(Boolean)
    .join(" - ");
}

const STATUS_LABELS = {
  APPROVED: "Aprovado",
  FAILED: "Reprovado",
};

export default function CreateEnrollmentForm({ setFeedback }) {
  const [classrooms, setClassrooms] = useState([]);
  const [eligibleEnrollments, setEligibleEnrollments] = useState([]);

  const [classroomId, setClassroomId] = useState("");
  const [studentId, setStudentId] = useState("");

  const [loadingClassrooms, setLoadingClassrooms] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    async function loadClassrooms() {
      try {
        const data = await getClassroomsForEnrollment();
        setClassrooms(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Erro ao carregar turmas.");
      } finally {
        setLoadingClassrooms(false);
      }
    }

    loadClassrooms();
  }, []);

  async function handleClassroomChange(value) {
    setClassroomId(value);
    setStudentId("");
    setEligibleEnrollments([]);
    setError("");

    if (!value) return;

    try {
      setLoadingStudents(true);

      const data = await getEligibleStudents(value);

      setEligibleEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Erro ao buscar alunos elegíveis.");
    } finally {
      setLoadingStudents(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!classroomId || !studentId) {
      setError("Selecione uma turma e um aluno.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setFeedback("");

      await createEnrollment({
        studentId,
        classroomId,
        status: "ACTIVE",
      });

      setFeedback("Aluno alocado à turma com sucesso!");

      // Remove o aluno da lista de candidatos após a alocação.
      setEligibleEnrollments((previous) =>
        previous.filter(
          (item) => String(item.student.id) !== String(studentId),
        ),
      );

      setStudentId("");
    } catch (err) {
      setError(err.message || "Erro ao realizar matrícula.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h2 className="text-xl font-semibold text-gray-800">
        Alocar aluno em turma
      </h2>

      <div className="flex flex-col gap-2">
        <label className={labelStyle}>Turma de destino</label>

        <select
          value={classroomId}
          onChange={(e) => handleClassroomChange(e.target.value)}
          className={inputStyle}
          disabled={loadingClassrooms || loading}
          required
        >
          <option value="">
            {loadingClassrooms ? "Carregando turmas..." : "Selecione uma turma"}
          </option>

          {classrooms.map((classroom) => (
            <option key={classroom.id} value={classroom.id}>
              {getClassroomName(classroom)}
            </option>
          ))}
        </select>
      </div>

      {classroomId && (
        <div className="flex flex-col gap-2">
          <label className={labelStyle}>Alunos elegíveis</label>

          {loadingStudents ? (
            <p className="text-sm text-gray-500">
              Consultando resultados do ano anterior...
            </p>
          ) : eligibleEnrollments.length > 0 ? (
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className={inputStyle}
              required
            >
              <option value="">Selecione um aluno</option>

              {eligibleEnrollments.map((enrollment) => (
                <option
                  key={enrollment.student.id}
                  value={enrollment.student.id}
                >
                  {getStudentName(enrollment.student)}
                  {" — "}
                  {enrollment.student.matricula || "Sem matrícula"}
                  {" — "}
                  {STATUS_LABELS[enrollment.status] || enrollment.status}
                </option>
              ))}
            </select>
          ) : (
            <p className="rounded-lg bg-gray-100 p-3 text-sm text-gray-600">
              Nenhum aluno elegível encontrado para esta turma.
            </p>
          )}
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={
          loading ||
          loadingClassrooms ||
          loadingStudents ||
          !studentId ||
          !classroomId
        }
        className={buttonStyle}
      >
        {loading ? "Alocando..." : "Alocar aluno"}
      </button>
    </form>
  );
}
