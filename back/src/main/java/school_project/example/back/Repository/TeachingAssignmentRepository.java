package school_project.example.back.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import school_project.example.back.Entity.TeachingAssignment;

/**
 * Repositório para acesso às atribuições docentes.
 * Permite consultar vínculos de professor, turma e disciplina.
 */
public interface TeachingAssignmentRepository
        extends JpaRepository<TeachingAssignment, Long> {

    List<TeachingAssignment> findByTeacherId(Long teacherId);

    List<TeachingAssignment> findByClassroomId(Long classroomId);

    List<TeachingAssignment> findBySubjectId(Long subjectId);

    List<TeachingAssignment> findByTeacherIdAndClassroomId(
            Long teacherId,
            Long classroomId);

    Optional<TeachingAssignment> findByTeacherIdAndClassroomIdAndSubjectId(
            Long teacherId,
            Long classroomId,
            Long subjectId);

    boolean existsByTeacherIdAndClassroomIdAndSubjectId(
            Long teacherId,
            Long classroomId,
            Long subjectId);

    boolean existsByTeacherIdAndClassroomIdAndSubjectIdAndIdNot(
            Long teacherId,
            Long classroomId,
            Long subjectId,
            Long id);

    Page<TeachingAssignment> findAll(Pageable pageable);

    Page<TeachingAssignment> findByTeacher_User_FirstNameContainingIgnoreCaseOrTeacher_User_LastNameContainingIgnoreCaseOrClassroom_NameContainingIgnoreCaseOrSubject_NomeContainingIgnoreCase(
            String teacherFirstName, String teacherLastName, String classroomName, String subjectNome, Pageable pageable);
}