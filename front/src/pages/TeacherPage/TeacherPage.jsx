// Reúne as turmas do professor e os fluxos de consulta e lançamento de notas e presenças.
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  GraduationCap,
  LogOut,
  Save,
  School,
  Users,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { getTeacherByUserId } from "../../Services/teacherService";
import { getTeachingAssignmentsByTeacher } from "../../Services/teachingAssignmentService";
import { getEnrollmentsByClassroom } from "../../Services/enrollmentService";
import { getAcademicPeriods } from "../../Services/academicPeriodService";
import {
  createGrade,
  getGradesByAssignment,
  updateGrade,
} from "../../Services/gradeService";
import {
  createAttendance,
  getAttendancesByAssignment,
  updateAttendance,
} from "../../Services/attendanceService";

const tabs = [
  { id: "classes", label: "Turmas", icon: School },
  { id: "grades", label: "Notas", icon: ClipboardCheck },
  { id: "attendance", label: "Presença", icon: CalendarCheck },
];

function studentName(enrollment) {
  const user = enrollment?.student?.user;
  return `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Aluno";
}

export default function TeacherPage() {
  const { auth, signOut } = useAuth();

  const [teacher, setTeacher] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [grades, setGrades] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [activeTab, setActiveTab] = useState("classes");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const selectedAssignment = useMemo(
    () =>
      assignments.find(
        (assignment) => assignment.id === Number(selectedAssignmentId),
      ) || null,
    [assignments, selectedAssignmentId],
  );

  useEffect(() => {
    let active = true;

    async function loadTeacherArea() {
      try {
        setLoading(true);
        setError("");

        const [teacherData, periodData] = await Promise.all([
          getTeacherByUserId(auth.user.id),
          getAcademicPeriods(),
        ]);

        if (!active) return;

        setTeacher(teacherData);
        setPeriods(periodData);
        if (periodData.length > 0) {
          setSelectedPeriodId(String(periodData[0].id));
        }

        const assignmentData =
          await getTeachingAssignmentsByTeacher(teacherData.id);

        if (!active) return;

        setAssignments(assignmentData);
        if (assignmentData.length > 0) {
          setSelectedAssignmentId(String(assignmentData[0].id));
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTeacherArea();
    return () => {
      active = false;
    };
  }, [auth?.user?.id]);

  useEffect(() => {
    let active = true;

    async function loadAssignmentData() {
      if (!selectedAssignment) return;

      try {
        setLoading(true);
        setError("");
        setFeedback("");

        const [classroomEnrollments, assignmentGrades, assignmentAttendances] =
          await Promise.all([
            getEnrollmentsByClassroom(selectedAssignment.classroom.id),
            getGradesByAssignment(selectedAssignment.id),
            getAttendancesByAssignment(selectedAssignment.id),
          ]);

        if (!active) return;

        setEnrollments(
          classroomEnrollments.filter(
            (enrollment) => enrollment.status === "ACTIVE",
          ),
        );
        setGrades(assignmentGrades);
        setAttendances(assignmentAttendances);
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAssignmentData();
    return () => {
      active = false;
    };
  }, [selectedAssignment]);

  function getGrade(enrollmentId) {
    return grades.find(
      (grade) =>
        grade.enrollment.id === enrollmentId &&
        grade.period.id === Number(selectedPeriodId),
    );
  }

  function getAttendance(enrollmentId) {
    return attendances.find(
      (attendance) =>
        attendance.enrollment.id === enrollmentId &&
        attendance.date === attendanceDate,
    );
  }

  async function saveGrade(enrollmentId) {
    if (!selectedPeriodId || !selectedAssignment) return;

    const existing = getGrade(enrollmentId);
    const valueInput = document.getElementById(
      `grade-${enrollmentId}-${selectedPeriodId}`,
    );
    const recoveryInput = document.getElementById(
      `recovery-${enrollmentId}-${selectedPeriodId}`,
    );
    const value = valueInput?.value === "" ? null : Number(valueInput?.value);
    const recoveryValue =
      recoveryInput?.value === "" ? null : Number(recoveryInput?.value);

    if (value === null || value < 0 || value > 10) {
      setError("Informe uma nota principal entre 0 e 10.");
      return;
    }

    if (
      recoveryValue !== null &&
      (recoveryValue < 0 || recoveryValue > 10)
    ) {
      setError("Informe uma recuperação entre 0 e 10.");
      return;
    }

    const data = {
      enrollmentId,
      teachingAssignmentId: selectedAssignment.id,
      periodId: Number(selectedPeriodId),
      value,
      recoveryValue,
    };

    try {
      setSaving(true);
      setError("");

      const saved = existing
        ? await updateGrade(existing.id, data)
        : await createGrade(data);

      setGrades((current) => {
        const withoutCurrent = current.filter(
          (grade) =>
            !(
              grade.enrollment.id === enrollmentId &&
              grade.period.id === Number(selectedPeriodId)
            ),
        );
        return [...withoutCurrent, saved];
      });
      setFeedback("Nota salva.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveAttendance(enrollmentId, status) {
    if (!selectedAssignment || !attendanceDate) return;

    const existing = getAttendance(enrollmentId);
    const data = {
      enrollmentId,
      teachingAssignmentId: selectedAssignment.id,
      date: attendanceDate,
      status,
    };

    try {
      setSaving(true);
      setError("");

      const saved = existing
        ? await updateAttendance(existing.id, data)
        : await createAttendance(data);

      setAttendances((current) => {
        const withoutCurrent = current.filter(
          (attendance) =>
            !(
              attendance.enrollment.id === enrollmentId &&
              attendance.date === attendanceDate
            ),
        );
        return [...withoutCurrent, saved];
      });
      setFeedback("Presença registrada.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900">
      <header className="mx-auto mb-6 flex max-w-6xl items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="text-left">
          <p className="text-sm text-slate-500">Área do Professor</p>
          <h1 className="m-0 text-2xl font-semibold text-slate-900">
            Olá, {teacher?.user?.firstName || auth.user.firstName}
          </h1>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 font-medium hover:bg-slate-100"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </header>

      <main className="mx-auto max-w-6xl">
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-red-700">
            {error}
          </div>
        )}

        {feedback && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-emerald-700">
            {feedback}
          </div>
        )}

        {loading && (
          <p className="rounded-xl border border-slate-200 bg-white p-6">
            Carregando área do professor...
          </p>
        )}

        {!loading && assignments.length === 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">
            <BookOpen className="mx-auto mb-3 h-8 w-8" />
            Nenhuma disciplina foi atribuída a você.
          </section>
        )}

        {!loading && assignments.length > 0 && (
          <>
            <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Turma, matéria e disciplina
              </label>
              <select
                value={selectedAssignmentId || ""}
                onChange={(event) =>
                  setSelectedAssignmentId(event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3"
              >
                {assignments.map((assignment) => (
                  <option key={assignment.id} value={assignment.id}>
                    {assignment.classroom.name} — {assignment.subject.nome}
                  </option>
                ))}
              </select>
            </section>

            <nav className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setFeedback("");
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold ${
                      activeTab === tab.id
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {activeTab === "classes" && (
              <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid gap-4 text-left md:grid-cols-3"
              >
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <School className="mb-3 h-6 w-6 text-sky-600" />
                  <p className="text-sm text-slate-500">Turma</p>
                  <h2 className="m-0 mt-1 text-xl">
                    {selectedAssignment?.classroom.name}
                  </h2>
                </article>
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <BookOpen className="mb-3 h-6 w-6 text-violet-600" />
                  <p className="text-sm text-slate-500">Disciplina</p>
                  <h2 className="m-0 mt-1 text-xl">
                    {selectedAssignment?.subject.nome}
                  </h2>
                </article>
                <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <Users className="mb-3 h-6 w-6 text-emerald-600" />
                  <p className="text-sm text-slate-500">Alunos ativos</p>
                  <h2 className="m-0 mt-1 text-xl">{enrollments.length}</h2>
                </article>

                <article className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-lg">Lista da turma</h2>
                  {enrollments.length === 0 ? (
                    <p className="mt-3 text-slate-500">
                      Não há alunos ativos nesta turma.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-slate-100">
                      {enrollments.map((enrollment) => (
                        <div
                          key={enrollment.id}
                          className="flex items-center justify-between py-3"
                        >
                          <span>{studentName(enrollment)}</span>
                          <span className="text-sm text-slate-500">
                            {enrollment.student.matricula}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </motion.section>
            )}

            {activeTab === "grades" && (
              <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm"
              >
                <div className="mb-4 max-w-sm">
                  <label className="mb-2 block text-sm font-semibold">
                    Período acadêmico
                  </label>
                  <select
                    value={selectedPeriodId}
                    onChange={(event) =>
                      setSelectedPeriodId(event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    {periods.map((period) => (
                      <option key={period.id} value={period.id}>
                        {period.number} — {period.name}
                      </option>
                    ))}
                  </select>
                </div>

                {enrollments.length === 0 ? (
                  <p className="text-slate-500">
                    Não há alunos ativos nesta turma.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-200 text-sm text-slate-500">
                          <th className="py-3 pr-3">Aluno</th>
                          <th className="py-3 pr-3">Nota</th>
                          <th className="py-3 pr-3">Recuperação</th>
                          <th className="py-3">Ação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enrollments.map((enrollment) => {
                          const grade = getGrade(enrollment.id);
                          return (
                            <tr
                              key={`${enrollment.id}-${selectedPeriodId}`}
                              className="border-b border-slate-100"
                            >
                              <td className="py-3 pr-3">
                                {studentName(enrollment)}
                              </td>
                              <td className="py-3 pr-3">
                                <input
                                  id={`grade-${enrollment.id}-${selectedPeriodId}`}
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  defaultValue={grade?.value ?? ""}
                                  className="w-24 rounded-lg border border-slate-300 px-2 py-2"
                                />
                              </td>
                              <td className="py-3 pr-3">
                                <input
                                  id={`recovery-${enrollment.id}-${selectedPeriodId}`}
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  defaultValue={grade?.recoveryValue ?? ""}
                                  className="w-24 rounded-lg border border-slate-300 px-2 py-2"
                                />
                              </td>
                              <td className="py-3">
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => saveGrade(enrollment.id)}
                                  className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-50"
                                >
                                  <Save className="h-4 w-4" />
                                  Salvar
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.section>
            )}

            {activeTab === "attendance" && (
              <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm"
              >
                <div className="mb-4 max-w-sm">
                  <label className="mb-2 block text-sm font-semibold">
                    Data da chamada
                  </label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(event) =>
                      setAttendanceDate(event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>

                {enrollments.length === 0 ? (
                  <p className="text-slate-500">
                    Não há alunos ativos nesta turma.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {enrollments.map((enrollment) => {
                      const attendance = getAttendance(enrollment.id);
                      return (
                        <div
                          key={enrollment.id}
                          className="grid items-center gap-3 py-3 md:grid-cols-[1fr_220px]"
                        >
                          <span>{studentName(enrollment)}</span>
                          <select
                            value={attendance?.status || "PRESENT"}
                            disabled={saving}
                            onChange={(event) =>
                              saveAttendance(
                                enrollment.id,
                                event.target.value,
                              )
                            }
                            className="rounded-lg border border-slate-300 px-3 py-2"
                          >
                            <option value="PRESENT">Presente</option>
                            <option value="ABSENT">Ausente</option>
                            <option value="JUSTIFIED">
                              Falta justificada
                            </option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
