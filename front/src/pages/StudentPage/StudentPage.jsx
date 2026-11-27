// Carrega os dados do aluno autenticado e apresenta matrículas, notas e frequência.
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LogOut,
  School,
  UserRound,
  Users,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { getCurrentStudent } from "../../Services/studentService";
import { getCurrentStudentEnrollments } from "../../Services/enrollmentService";
import { getCurrentStudentGrades } from "../../Services/gradeService";
import { getCurrentStudentAttendances } from "../../Services/attendanceService";

const tabs = [
  { id: "overview", label: "Início", icon: School },
  { id: "grades", label: "Boletim", icon: ClipboardList },
  { id: "attendance", label: "Frequência", icon: CalendarDays },
  { id: "enrollments", label: "Matrículas", icon: GraduationCap },
];

const enrollmentStatusLabels = {
  ACTIVE: "Ativa",
  APPROVED: "Aprovada",
  FAILED: "Reprovada",
  TRANSFERRED: "Transferida",
  CANCELLED: "Cancelada",
};

const attendanceStatusLabels = {
  PRESENT: "Presente",
  ABSENT: "Ausente",
  JUSTIFIED: "Falta justificada",
};

function subjectName(grade) {
  return grade?.teachingAssignment?.subject?.nome || "Disciplina";
}

function classroomName(enrollment) {
  const classroom = enrollment?.classroom;
  return classroom
    ? `${classroom.name}${classroom.academicYear ? ` — ${classroom.academicYear}` : ""}`
    : "Turma não informada";
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm">
      <div className={`mb-4 inline-flex rounded-xl p-3 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      {detail && <p className="mt-1 text-sm text-slate-500">{detail}</p>}
    </article>
  );
}

export default function StudentPage() {
  const { auth, signOut } = useAuth();

  const [student, setStudent] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState("");
  const [grades, setGrades] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedEnrollment = useMemo(
    () =>
      enrollments.find(
        (enrollment) => enrollment.id === Number(selectedEnrollmentId),
      ) || null,
    [enrollments, selectedEnrollmentId],
  );

  const attendanceSummary = useMemo(() => {
    const present = attendances.filter(
      (attendance) => attendance.status === "PRESENT",
    ).length;
    const absent = attendances.filter(
      (attendance) => attendance.status === "ABSENT",
    ).length;
    const justified = attendances.filter(
      (attendance) => attendance.status === "JUSTIFIED",
    ).length;
    const counted = present + absent;

    return {
      present,
      absent,
      justified,
      total: attendances.length,
      percentage: counted > 0 ? Math.round((present / counted) * 100) : null,
    };
  }, [attendances]);

  useEffect(() => {
    let active = true;

    async function loadStudentArea() {
      try {
        setLoading(true);
        setError("");

        const studentData = await getCurrentStudent();
        if (!active) return;

        setStudent(studentData);
        const enrollmentData = await getCurrentStudentEnrollments();
        if (!active) return;

        const orderedEnrollments = [...enrollmentData].sort((a, b) => {
          if (a.status === "ACTIVE" && b.status !== "ACTIVE") return -1;
          if (b.status === "ACTIVE" && a.status !== "ACTIVE") return 1;
          return b.id - a.id;
        });

        setEnrollments(orderedEnrollments);
        if (orderedEnrollments.length > 0) {
          setSelectedEnrollmentId(String(orderedEnrollments[0].id));
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadStudentArea();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAcademicDetails() {
      if (!selectedEnrollment) {
        setGrades([]);
        setAttendances([]);
        return;
      }

      try {
        setDetailsLoading(true);
        setError("");
        const [gradeData, attendanceData] = await Promise.all([
          getCurrentStudentGrades(selectedEnrollment.id),
          getCurrentStudentAttendances(selectedEnrollment.id),
        ]);

        if (!active) return;
        setGrades(
          [...gradeData].sort(
            (a, b) =>
              (a.period?.number ?? 0) - (b.period?.number ?? 0) ||
              subjectName(a).localeCompare(subjectName(b), "pt-BR"),
          ),
        );
        setAttendances(
          [...attendanceData].sort((a, b) =>
            b.date.localeCompare(a.date),
          ),
        );
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setDetailsLoading(false);
      }
    }

    loadAcademicDetails();
    return () => {
      active = false;
    };
  }, [selectedEnrollment]);

  const activeEnrollment = enrollments.find(
    (enrollment) => enrollment.status === "ACTIVE",
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-6">
      <header className="mx-auto mb-6 flex max-w-6xl items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 text-left">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Portal do Aluno</p>
            <h1 className="m-0 text-xl font-semibold text-slate-900 sm:text-2xl">
              Olá, {student?.user?.firstName || auth?.user?.firstName || "aluno"}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 font-medium hover:bg-slate-100 sm:px-4"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </header>

      <main className="mx-auto max-w-6xl">
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-left">
            Carregando seus dados escolares...
          </p>
        ) : (
          <>
            <section className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={UserRound}
                label="Matrícula"
                value={student?.matricula || "—"}
                detail="Identificação escolar"
                color="bg-indigo-50 text-indigo-700"
              />
              <StatCard
                icon={School}
                label="Turma atual"
                value={activeEnrollment?.classroom?.name || "Sem turma ativa"}
                detail={
                  activeEnrollment?.classroom?.academicYear
                    ? `Ano letivo ${activeEnrollment.classroom.academicYear}`
                    : "Consulte seu histórico de matrículas"
                }
                color="bg-sky-50 text-sky-700"
              />
              <StatCard
                icon={BookOpen}
                label="Notas lançadas"
                value={detailsLoading ? "…" : grades.length}
                detail="Na matrícula selecionada"
                color="bg-violet-50 text-violet-700"
              />
              <StatCard
                icon={CheckCircle2}
                label="Frequência"
                value={
                  detailsLoading
                    ? "…"
                    : attendanceSummary.percentage === null
                      ? "Sem dados"
                      : `${attendanceSummary.percentage}%`
                }
                detail="Presenças entre aulas com presença definida"
                color="bg-emerald-50 text-emerald-700"
              />
            </section>

            <nav
              aria-label="Seções da área do aluno"
              className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm md:grid-cols-4"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={activeTab === tab.id ? "page" : undefined}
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

            {enrollments.length > 0 && (
              <section className="mb-5 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <label
                    htmlFor="student-enrollment"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Matrícula para consultar
                  </label>
                  <p className="mt-1 text-sm text-slate-500">
                    Selecione uma matrícula para ver seu boletim e frequência.
                  </p>
                </div>
                <select
                  id="student-enrollment"
                  value={selectedEnrollmentId}
                  onChange={(event) =>
                    setSelectedEnrollmentId(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 sm:max-w-sm"
                >
                  {enrollments.map((enrollment) => (
                    <option key={enrollment.id} value={enrollment.id}>
                      {classroomName(enrollment)} —{" "}
                      {enrollmentStatusLabels[enrollment.status] ||
                        enrollment.status}
                    </option>
                  ))}
                </select>
              </section>
            )}

            {enrollments.length === 0 ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <School className="mx-auto mb-3 h-8 w-8 text-slate-400" />
                <h2 className="text-lg font-semibold">Nenhuma matrícula encontrada</h2>
                <p className="mt-2 text-slate-500">
                  Seus dados acadêmicos aparecerão aqui quando uma matrícula
                  estiver vinculada ao seu cadastro.
                </p>
              </section>
            ) : (
              <>
                {activeTab === "overview" && (
                  <motion.section
                    key="overview"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid gap-4 text-left lg:grid-cols-2"
                  >
                    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <School className="h-5 w-5 text-sky-700" />
                        Matrícula selecionada
                      </h2>
                      <dl className="mt-4 grid grid-cols-2 gap-4">
                        <div>
                          <dt className="text-sm text-slate-500">Turma</dt>
                          <dd className="mt-1 font-medium">
                            {selectedEnrollment?.classroom?.name || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm text-slate-500">Ano letivo</dt>
                          <dd className="mt-1 font-medium">
                            {selectedEnrollment?.classroom?.academicYear || "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm text-slate-500">Situação</dt>
                          <dd className="mt-1 font-medium">
                            {enrollmentStatusLabels[selectedEnrollment?.status] ||
                              selectedEnrollment?.status ||
                              "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm text-slate-500">Série</dt>
                          <dd className="mt-1 font-medium">
                            {selectedEnrollment?.classroom?.schoolGrade?.grau ||
                              "—"}
                          </dd>
                        </div>
                      </dl>
                    </article>

                    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <Users className="h-5 w-5 text-emerald-700" />
                        Resumo acadêmico
                      </h2>
                      {detailsLoading ? (
                        <p className="mt-4 text-slate-500">
                          Carregando notas e frequência...
                        </p>
                      ) : (
                        <div className="mt-4 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-slate-500">
                              Notas registradas
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                              {grades.length}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">
                              Aulas registradas
                            </p>
                            <p className="mt-1 text-2xl font-semibold">
                              {attendanceSummary.total}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">Presenças</p>
                            <p className="mt-1 font-semibold text-emerald-700">
                              {attendanceSummary.present}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-slate-500">
                              Ausências registradas
                            </p>
                            <p className="mt-1 font-semibold text-red-700">
                              {attendanceSummary.absent +
                                attendanceSummary.justified}
                            </p>
                            <p className="text-xs text-slate-500">
                              {attendanceSummary.absent} não justificadas ·{" "}
                              {attendanceSummary.justified} justificadas
                            </p>
                          </div>
                        </div>
                      )}
                    </article>
                  </motion.section>
                )}

                {activeTab === "grades" && (
                  <motion.section
                    key="grades"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm sm:p-5"
                  >
                    <h2 className="text-lg font-semibold">Boletim escolar</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Notas por disciplina e período para{" "}
                      {classroomName(selectedEnrollment)}.
                    </p>
                    {detailsLoading ? (
                      <p className="mt-5 text-slate-500">Carregando boletim...</p>
                    ) : grades.length === 0 ? (
                      <p className="mt-5 rounded-xl bg-slate-50 p-4 text-slate-600">
                        Ainda não há notas lançadas para esta matrícula.
                      </p>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left">
                          <thead>
                            <tr className="border-b border-slate-200 text-sm text-slate-500">
                              <th className="py-3 pr-4">Período</th>
                              <th className="py-3 pr-4">Disciplina</th>
                              <th className="py-3 pr-4">Nota</th>
                              <th className="py-3">Recuperação</th>
                            </tr>
                          </thead>
                          <tbody>
                            {grades.map((grade) => (
                              <tr
                                key={grade.id}
                                className="border-b border-slate-100"
                              >
                                <td className="py-3 pr-4">
                                  {grade.period?.name ||
                                    `Período ${grade.period?.number ?? "—"}`}
                                </td>
                                <td className="py-3 pr-4">{subjectName(grade)}</td>
                                <td className="py-3 pr-4 font-semibold">
                                  {grade.value ?? "—"}
                                </td>
                                <td className="py-3">
                                  {grade.recoveryValue ?? "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </motion.section>
                )}

                {activeTab === "attendance" && (
                  <motion.section
                    key="attendance"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm sm:p-5"
                  >
                    <h2 className="text-lg font-semibold">
                      Frequência e presenças
                    </h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-4">
                      {[
                        ["Aulas registradas", attendanceSummary.total],
                        ["Presenças", attendanceSummary.present],
                        ["Faltas", attendanceSummary.absent],
                        ["Justificadas", attendanceSummary.justified],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl bg-slate-50 p-4">
                          <p className="text-sm text-slate-500">{label}</p>
                          <p className="mt-1 text-xl font-semibold">{value}</p>
                        </div>
                      ))}
                    </div>
                    {detailsLoading ? (
                      <p className="mt-5 text-slate-500">
                        Carregando registros de frequência...
                      </p>
                    ) : attendances.length === 0 ? (
                      <p className="mt-5 rounded-xl bg-slate-50 p-4 text-slate-600">
                        Ainda não há registros de frequência para esta matrícula.
                      </p>
                    ) : (
                      <div className="mt-4 divide-y divide-slate-100">
                        {attendances.map((attendance) => (
                          <div
                            key={attendance.id}
                            className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                          >
                            <div>
                              <p className="font-medium">
                                {attendance.teachingAssignment?.subject?.nome ||
                                  "Disciplina"}
                              </p>
                              <p className="text-sm text-slate-500">
                                {formatDate(attendance.date)}
                              </p>
                            </div>
                            <span
                              className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
                                attendance.status === "PRESENT"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : attendance.status === "ABSENT"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {attendanceStatusLabels[attendance.status] ||
                                attendance.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.section>
                )}

                {activeTab === "enrollments" && (
                  <motion.section
                    key="enrollments"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm sm:p-5"
                  >
                    <h2 className="text-lg font-semibold">Histórico escolar</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Turmas vinculadas ao seu cadastro e situação de cada matrícula.
                    </p>
                    <div className="mt-4 divide-y divide-slate-100">
                      {enrollments.map((enrollment) => (
                        <button
                          key={enrollment.id}
                          type="button"
                          onClick={() => {
                            setSelectedEnrollmentId(String(enrollment.id));
                            setActiveTab("overview");
                          }}
                          className="flex w-full flex-col gap-2 py-4 text-left hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="flex items-center gap-3">
                            <span className="rounded-xl bg-indigo-50 p-2 text-indigo-700">
                              <School className="h-5 w-5" />
                            </span>
                            <span>
                              <span className="block font-semibold">
                                {classroomName(enrollment)}
                              </span>
                              <span className="text-sm text-slate-500">
                                {enrollment.classroom?.schoolGrade?.grau ||
                                  "Série não informada"}
                              </span>
                            </span>
                          </span>
                          <span
                            className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
                              enrollment.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {enrollmentStatusLabels[enrollment.status] ||
                              enrollment.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.section>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
