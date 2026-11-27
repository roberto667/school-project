package school_project.example.back.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import school_project.example.back.Entity.Enrollment;
import school_project.example.back.Entity.enums.EnrollmentStatus;
import school_project.example.back.Entity.enums.Grau;

/**
 * Define as operações de persistência e as consultas de matrícula usadas pelas regras do domínio.
 */
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

        List<Enrollment> findByStudentId(Long studentId);

        List<Enrollment> findByClassroomId(Long classroomId);

        List<Enrollment> findByStudentIdAndStatus(
                        Long studentId,
                        EnrollmentStatus status);

        Optional<Enrollment> findByStudentIdAndClassroomId(
                        Long studentId,
                        Long classroomId);

        boolean existsByStudentIdAndClassroomId(
                        Long studentId,
                        Long classroomId);

        boolean existsByStudentIdAndStatus(
                        Long studentId,
                        EnrollmentStatus status);

        boolean existsByStudentIdAndStatusAndIdNot(
                        Long studentId,
                        EnrollmentStatus status,
                        Long enrollmentId);

        List<Enrollment> findByClassroom_AcademicYearAndStatusIn(
                        Integer academicYear,
                        Collection<EnrollmentStatus> statuses);

        List<Enrollment> findByClassroom_SchoolGrade_GrauAndClassroom_SchoolGrade_Ano(
                        Grau grau,
                        Integer ano);

        boolean existsByStudentId(Long studentId);

        Page<Enrollment> findAll(Pageable pageable);

        Page<Enrollment> findByStudent_User_FirstNameContainingIgnoreCaseOrStudent_User_LastNameContainingIgnoreCaseOrStudent_MatriculaContainingIgnoreCase(
                String firstName, String lastName, String matricula, Pageable pageable);
}