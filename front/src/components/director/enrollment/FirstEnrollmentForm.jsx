// Cadastra a primeira matrícula de alunos ainda sem vínculo com uma turma.
import { useEffect, useState } from "react";

import {
  getStudentsWithoutEnrollments,
  getClassroomsForEnrollment,
  createEnrollment,
} from "../../../Services/enrollmentService";

import { formStyle, inputStyle, labelStyle, buttonStyle } from "../formStyle";

export default function FirstEnrollmentForm({ setFeedback }) {
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [classroomId, setClassroomId] = useState("");

  const [loading, setLoading] = useState(false);

  async function loadData() {
    try {
      const [studentsData, classroomsData] = await Promise.all([
        getStudentsWithoutEnrollments(),
        getClassroomsForEnrollment(),
      ]);

      setStudents(studentsData);
      setClassrooms(classroomsData);
    } catch (error) {
      setFeedback?.({
        type: "error",
        message: error.message,
      });
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!studentId || !classroomId) return;

    try {
      setLoading(true);

      await createEnrollment({
        studentId,
        classroomId,
        status: "ACTIVE",
      });

      setFeedback?.({
        type: "success",
        message: "Primeira matrícula realizada com sucesso.",
      });

      setStudentId("");
      setClassroomId("");

      await loadData();
    } catch (error) {
      setFeedback?.({
        type: "error",
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  function getStudentName(student) {
    return (
      student.user?.name ||
      student.user?.nome ||
      student.nome ||
      student.name ||
      `Aluno ${student.id}`
    );
  }

  function getClassroomName(classroom) {
    const grade = classroom.schoolGrade;

    return [
      classroom.name,
      grade?.grau,
      grade?.ano ? `${grade.ano}º ano` : null,
      classroom.academicYear,
    ]
      .filter(Boolean)
      .join(" - ");
  }

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h2 className="text-xl font-semibold text-gray-800">
        Primeira matrícula
      </h2>

      <div>
        <label className={labelStyle}>Aluno</label>

        <select
          className={inputStyle}
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          required
        >
          <option value="">Selecione um aluno</option>

          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {getStudentName(student)} - {student.matricula}
            </option>
          ))}
        </select>

        {students.length === 0 && (
          <p className="mt-1 text-sm text-gray-500">
            Não existem alunos sem matrícula.
          </p>
        )}
      </div>

      <div>
        <label className={labelStyle}>Turma</label>

        <select
          className={inputStyle}
          value={classroomId}
          onChange={(e) => setClassroomId(e.target.value)}
          required
        >
          <option value="">Selecione uma turma</option>

          {classrooms.map((classroom) => (
            <option key={classroom.id} value={classroom.id}>
              {getClassroomName(classroom)}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className={buttonStyle}
        disabled={loading || students.length === 0}
      >
        {loading ? "Realizando matrícula..." : "Matricular aluno"}
      </button>
    </form>
  );
}
