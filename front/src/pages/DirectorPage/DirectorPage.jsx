// Organiza as ferramentas de gestão do diretor e alterna entre os módulos administrativos.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  UserPlus,
  UserPen,
  UserMinus,
  GraduationCap,
  BookOpen,
  LogOut,
  User2,
  List,
  School,
  Plus,
  Pen,
  Delete,
  ClipboardList,
  Calendar,
} from "lucide-react";

// Autenticação
import { useAuth } from "../../context/useAuth";

// Componentes de interface
import SiriAssistant from "../../components/director/SiriAssistant";
import { Dock } from "../../components/ui/docktwo/DockTwo";
import DirectorHeader from "../../components/director/DirectorHeader";
import ManagementArea from "../../components/director/ManagementArea";

// Alunos
import CreateStudentForm from "../../components/director/user/student/CreateStudentForm";
import UpdateStudentForm from "../../components/director/user/student/UpdateStudentForm";
import StudentTable from "../../components/director/user/student/StudentTable";

// Professores
import CreateTeacherForm from "../../components/director/user/teacher/CreateTeacherForm";
import UpdateTeacherForm from "../../components/director/user/teacher/UpdateTeacherForm";
import TeacherTable from "../../components/director/user/teacher/TeacherTable";

// Exclusão
import DeleteForm from "../../components/director/user/DeleteForm";

// Matérias
import CreateSubjectForm from "../../components/director/subject/CreateSubjectForm";
import UpdateSubjectForm from "../../components/director/subject/UpdateSubjectForm";
import DeleteSubjectForm from "../../components/director/subject/DeleteSubjectForm";
import SubjectTable from "../../components/director/subject/SubjectTable";

// Graus escolares
import SchoolGradeTable from "../../components/director/school_grade/SchoolGradeTable.jsx";
import CreateSchoolGradeForm from "../../components/director/school_grade/CreateSchoolGradeForm.jsx";

// Turmas
import ClassroomTable from "../../components/director/classroom/ClassroomTable.jsx";
import CreateClassroomForm from "../../components/director/classroom/CreateClassroomForm.jsx";

// Matrículas
import EnrollmentTable from "../../components/director/enrollment/EnrollmentTable";
import CreateEnrollmentForm from "../../components/director/enrollment/CreateEnrollmentForm";
import FirstEnrollmentForm from "../../components/director/enrollment/FirstEnrollmentForm";

// Atribuições de Ensino (Professor → Turma → Matéria)
import TeachingAssignmentTable from "../../components/director/teaching_assignment/TeachingAssignmentTable";
import CreateTeachingAssignmentForm from "../../components/director/teaching_assignment/CreateTeachingAssignmentForm";

// Períodos Acadêmicos
import AcademicPeriodTable from "../../components/director/academic_period/AcademicPeriodTable";
import CreateAcademicPeriodForm from "../../components/director/academic_period/CreateAcademicPeriodForm";

export default function DirectorPage() {
  const { auth, signOut } = useAuth();

  const [activeAction, setActiveAction] = useState(null);
  const [selectedAction, setSelectedAction] = useState("list");
  const [feedback, setFeedback] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);

  function openAction(action) {
    setFeedback("");
    setSelectedAction("list");
    setActiveAction(action);
  }

  function goBack() {
    setFeedback("");
    setSelectedAction("list");
    setActiveAction(null);
  }

  function selectAction(action) {
    setFeedback("");
    setSelectedAction(action);
  }

  // =========================
  // DOCK DE ATRIBUIÇÕES DE ENSINO
  // =========================

  const teachingAssignmentDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: Plus,
      label: "Alocar professor",
      onClick: () => selectAction("create"),
    },
  ];

  // =========================
  // DOCK DE MATRÍCULAS
  // =========================

  const enrollmentDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: Plus,
      label: "Alocar aluno",
      onClick: () => selectAction("create"),
    },
    {
      icon: UserPlus,
      label: "Primeira matrícula",
      onClick: () => selectAction("first"),
    },
  ];

  // =========================
  // DOCK CRUD
  // =========================

  const crudDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: UserPlus,
      label: "Adicionar",
      onClick: () => selectAction("create"),
    },
    {
      icon: UserPen,
      label: "Alterar",
      onClick: () => selectAction("update"),
    },
    {
      icon: UserMinus,
      label: "Desativar",
      onClick: () => selectAction("delete"),
    },
  ];

  // =========================
  // DOCK DE MATÉRIAS
  // =========================

  const subjectDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: Plus,
      label: "Adicionar",
      onClick: () => selectAction("create"),
    },
    {
      icon: Pen,
      label: "Alterar",
      onClick: () => selectAction("update"),
    },
    {
      icon: Delete,
      label: "Excluir",
      onClick: () => selectAction("delete"),
    },
  ];

  // =========================
  // DOCK DE GRAUS ESCOLARES
  // =========================

  const schoolGradeDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: Plus,
      label: "Adicionar",
      onClick: () => selectAction("create"),
    },
  ];

  // =========================
  // DOCK DE TURMAS
  // =========================

  const classroomDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: Plus,
      label: "Adicionar",
      onClick: () => selectAction("create"),
    },
  ];

  // =========================
  // DOCK DE PERÍODOS ACADÊMICOS
  // =========================

  const academicPeriodDockItems = [
    {
      icon: List,
      label: "Listar",
      onClick: () => selectAction("list"),
    },
    {
      icon: Plus,
      label: "Adicionar",
      onClick: () => selectAction("create"),
    },
  ];

  // =========================
  // DOCK PRINCIPAL
  // =========================

  const mainDockItems = [
    {
      icon: User2,
      label: "Aluno",
      onClick: () => openAction("student"),
    },
    {
      icon: GraduationCap,
      label: "Professor",
      onClick: () => openAction("teacher"),
    },
    {
      icon: BookOpen,
      label: "Matérias",
      onClick: () => openAction("subject"),
    },
    {
      icon: School,
      label: "Grau escolar",
      onClick: () => openAction("schoolGrade"),
    },
    {
      icon: School,
      label: "Turmas",
      onClick: () => openAction("classroom"),
    },
    {
      icon: ClipboardList,
      label: "Matrículas",
      onClick: () => openAction("enrollment"),
    },
    {
      icon: UserPen,
      label: "Atribuições",
      onClick: () => openAction("teachingAssignment"),
    },
    {
      icon: Calendar,
      label: "Períodos",
      onClick: () => openAction("academicPeriod"),
    },
    {
      icon: LogOut,
      label: "Sair",
      onClick: signOut,
    },
  ];

  // =========================
  // DOCK DO FOOTER
  // =========================

  const footerDockItems =
    activeAction === "subject"
      ? subjectDockItems
      : activeAction === "schoolGrade"
        ? schoolGradeDockItems
        : activeAction === "classroom"
          ? classroomDockItems
          : activeAction === "enrollment"
            ? enrollmentDockItems
            : activeAction === "teachingAssignment"
              ? teachingAssignmentDockItems
              : activeAction === "academicPeriod"
                ? academicPeriodDockItems
                : activeAction
                  ? crudDockItems
                  : mainDockItems;

  return (
    <div className="flex min-h-screen flex-col">
      {/* HEADER */}
      <AnimatePresence>
        {!assistantOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <DirectorHeader
              activeAction={activeAction}
              firstName={auth?.user?.firstName}
              goBack={goBack}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONTEÚDO PRINCIPAL */}
      <main
        className="
          relative
          flex
          w-full
          flex-1
          flex-col
          items-center
          justify-center
          px-4
          py-8
        "
      >
        <AnimatePresence mode="wait">
          {/* PÁGINA INICIAL */}
          {!activeAction && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
            >
              <SiriAssistant
                firstName={auth?.user?.firstName}
                onOpenChange={setAssistantOpen}
              />
            </motion.div>
          )}

          {/* ALUNOS */}
          {activeAction === "student" && (
            <ManagementArea
              key="student"
              title="Alunos"
              dockItems={[]}
              selectedAction={selectedAction}
              ListComponent={StudentTable}
              CreateForm={CreateStudentForm}
              UpdateForm={UpdateStudentForm}
              DeleteForm={DeleteForm}
              deleteLabel="Desativar Aluno"
              deleteEndpoint={(matricula) =>
                `/students/matricula/${encodeURIComponent(matricula)}/deactivate`
              }
              setFeedback={setFeedback}
            />
          )}

          {/* PROFESSORES */}
          {activeAction === "teacher" && (
            <ManagementArea
              key="teacher"
              title="Professores"
              dockItems={[]}
              selectedAction={selectedAction}
              ListComponent={TeacherTable}
              CreateForm={CreateTeacherForm}
              UpdateForm={UpdateTeacherForm}
              DeleteForm={DeleteForm}
              deleteLabel="Desativar Professor"
              deleteEndpoint={(matricula) =>
                `/teachers/matricula/${encodeURIComponent(matricula)}/deactivate`
              }
              setFeedback={setFeedback}
            />
          )}

          {/* MATÉRIAS */}
          {activeAction === "subject" && (
            <ManagementArea
              key="subject"
              title="Matérias"
              dockItems={[]}
              selectedAction={selectedAction}
              CreateForm={CreateSubjectForm}
              UpdateForm={UpdateSubjectForm}
              DeleteForm={DeleteSubjectForm}
              ListComponent={SubjectTable}
              setFeedback={setFeedback}
            />
          )}
        </AnimatePresence>

        {/* GRAUS ESCOLARES */}
        {activeAction === "schoolGrade" && (
          <ManagementArea
            key="schoolGrade"
            title="Graus escolares"
            dockItems={[]}
            selectedAction={selectedAction}
            ListComponent={SchoolGradeTable}
            CreateForm={CreateSchoolGradeForm}
            setFeedback={setFeedback}
          />
        )}

        {/* TURMAS */}
        {activeAction === "classroom" && (
          <ManagementArea
            key="classroom"
            title="Turmas"
            dockItems={[]}
            selectedAction={selectedAction}
            ListComponent={ClassroomTable}
            CreateForm={CreateClassroomForm}
            setFeedback={setFeedback}
          />
        )}

        {/* MATRÍCULAS */}
        {activeAction === "enrollment" &&
          (selectedAction === "first" ? (
            <div className="w-full flex justify-center">
              <FirstEnrollmentForm setFeedback={setFeedback} />
            </div>
          ) : (
            <ManagementArea
              key="enrollment"
              title="Matrículas"
              dockItems={[]}
              selectedAction={selectedAction}
              ListComponent={EnrollmentTable}
              CreateForm={CreateEnrollmentForm}
              setFeedback={setFeedback}
            />
          ))}

        {/* ATRIBUIÇÕES DE ENSINO */}
        {activeAction === "teachingAssignment" && (
          <ManagementArea
            key="teachingAssignment"
            title="Atribuições de Ensino"
            dockItems={[]}
            selectedAction={selectedAction}
            ListComponent={TeachingAssignmentTable}
            CreateForm={CreateTeachingAssignmentForm}
            setFeedback={setFeedback}
          />
        )}

        {/* PERÍODOS ACADÊMICOS */}
        {activeAction === "academicPeriod" && (
          <ManagementArea
            key="academicPeriod"
            title="Períodos Acadêmicos"
            dockItems={[]}
            selectedAction={selectedAction}
            ListComponent={AcademicPeriodTable}
            CreateForm={CreateAcademicPeriodForm}
            setFeedback={setFeedback}
          />
        )}

        {/* FEEDBACK */}
        {feedback && (
          <p className="mt-4 text-center font-semibold">
            {typeof feedback === "string" ? feedback : feedback.message}
          </p>
        )}
      </main>

      {/* FOOTER */}
      <AnimatePresence>
        {!assistantOpen && (
          <motion.footer
            key={activeAction ?? "home"}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.25 }}
            className="
              mt-auto
              flex
              w-full
              shrink-0
              justify-center
              px-4
              pb-6
              pt-3
            "
          >
            <Dock items={footerDockItems} />
          </motion.footer>
        )}
      </AnimatePresence>
    </div>
  );
}
