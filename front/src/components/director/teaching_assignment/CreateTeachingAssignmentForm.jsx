// Associa professor, turma e matéria para criar uma atribuição de ensino.
import { useEffect, useState } from "react";
import { getTeachers } from "../../../Services/teacherService";
import { getClassrooms } from "../../../Services/classroomService";
import { getSubjects } from "../../../Services/subjectService";
import { createTeachingAssignment } from "../../../Services/teachingAssignmentService";
import { formStyle, inputStyle, labelStyle, buttonStyle } from "../formStyle";

export default function CreateTeachingAssignmentForm({ setFeedback }) {
  const [teachers, setTeachers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [teacherId, setTeacherId] = useState("");
  const [classroomId, setClassroomId] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [error, setError] = useState("");

  // Carrega professores, turmas e matérias ao montar o componente
  useEffect(() => {
    async function loadData() {
      try {
        const [teachersData, classroomsData, subjectsData] = await Promise.all([
          getTeachers(),
          getClassrooms(),
          getSubjects(),
        ]);

        if (!Array.isArray(teachersData)) {
          throw new Error("A API não retornou uma lista de professores.");
        }
        if (!Array.isArray(classroomsData)) {
          throw new Error("A API não retornou uma lista de turmas.");
        }
        if (!Array.isArray(subjectsData)) {
          throw new Error("A API não retornou uma lista de matérias.");
        }

        setTeachers(teachersData);
        setClassrooms(classroomsData);
        setSubjects(subjectsData);
      } catch (err) {
        setError(err.message || "Erro ao carregar os dados para o formulário.");
      } finally {
        setLoadingData(false);
      }
    }

    loadData();
  }, []);

  // Formata nome do professor para exibição no select
  function formatTeacher(teacher) {
    if (!teacher || !teacher.user) {
      return "Professor sem nome";
    }
    return `${teacher.user.firstName} ${teacher.user.lastName} (Matrícula: ${teacher.matricula})`;
  }

  // Formata turma para exibição no select
  function formatClassroom(classroom) {
    if (!classroom) {
      return "Turma sem nome";
    }
    const grade = classroom.schoolGrade
      ? `${classroom.schoolGrade.grau} - ${classroom.schoolGrade.ano}º ano`
      : "Sem ano escolar";
    return `${classroom.name} (${grade}) - ${classroom.academicYear}`;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!teacherId) {
      setError("Selecione um professor.");
      return;
    }

    if (!classroomId) {
      setError("Selecione uma turma.");
      return;
    }

    if (!subjectId) {
      setError("Selecione uma matéria.");
      return;
    }

    setLoading(true);
    setError("");
    setFeedback("");

    try {
      const assignment = await createTeachingAssignment(teacherId, classroomId, subjectId);

      const teacher = teachers.find((t) => t.id === Number(teacherId));
      const classroom = classrooms.find((c) => c.id === Number(classroomId));
      const subject = subjects.find((s) => s.id === Number(subjectId));

      const teacherName = teacher ? formatTeacher(teacher) : "Professor";
      const classroomName = classroom ? formatClassroom(classroom) : "Turma";
      const subjectName = subject ? subject.nome : "Matéria";

      setFeedback(`Atribuição criada: ${teacherName} → ${classroomName} → ${subjectName}`);

      setTeacherId("");
      setClassroomId("");
      setSubjectId("");
    } catch (err) {
      setError(err.message || "Erro ao criar a atribuição.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={formStyle}>
      <h2 className="text-xl font-semibold text-gray-800">Alocar professor a turma</h2>

      {/* PROFESSOR */}
      <div className="flex flex-col gap-2">
        <label className={labelStyle}>Professor</label>

        <select
          value={teacherId}
          onChange={(e) => setTeacherId(e.target.value)}
          disabled={loadingData}
          required
          className={inputStyle}
        >
          <option value="">
            {loadingData ? "Carregando..." : "Selecione o professor"}
          </option>

          {teachers.map((teacher) => (
            <option key={teacher.id} value={teacher.id}>
              {formatTeacher(teacher)}
            </option>
          ))}
        </select>
      </div>

      {/* TURMA */}
      <div className="flex flex-col gap-2">
        <label className={labelStyle}>Turma</label>

        <select
          value={classroomId}
          onChange={(e) => setClassroomId(e.target.value)}
          disabled={loadingData}
          required
          className={inputStyle}
        >
          <option value="">
            {loadingData ? "Carregando..." : "Selecione a turma"}
          </option>

          {classrooms.map((classroom) => (
            <option key={classroom.id} value={classroom.id}>
              {formatClassroom(classroom)}
            </option>
          ))}
        </select>
      </div>

      {/* MATÉRIA */}
      <div className="flex flex-col gap-2">
        <label className={labelStyle}>Matéria</label>

        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          disabled={loadingData}
          required
          className={inputStyle}
        >
          <option value="">
            {loadingData ? "Carregando..." : "Selecione a matéria"}
          </option>

          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.nome}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading || loadingData}
        className={buttonStyle}
      >
        {loading ? "Alocando..." : "Alocar professor"}
      </button>
    </form>
  );
}