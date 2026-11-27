package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.school.Enrollment.EnrollmentRequestDTO;
import school_project.example.back.DTO.school.Enrollment.EnrollmentResponseDTO;
import school_project.example.back.DTO.users.Student.StudentResponseDTO;
import school_project.example.back.Entity.enums.EnrollmentStatus;

/**
 * Define o contrato das operações de matrícula, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface EnrollmentService {

        EnrollmentResponseDTO createEnrollment(
                        EnrollmentRequestDTO dto);

        EnrollmentResponseDTO getEnrollment(Long enrollmentId);

        Page<EnrollmentResponseDTO> getAllEnrollments(Pageable pageable);

        Page<EnrollmentResponseDTO> searchEnrollments(String search, Pageable pageable);

        List<EnrollmentResponseDTO> getAllEnrollmentsList();

        List<EnrollmentResponseDTO> getEnrollmentsByStudent(
                        Long studentId);

        List<EnrollmentResponseDTO> getEnrollmentsByClassroom(
                        Long classroomId);

        List<EnrollmentResponseDTO> getEnrollmentsByStudentAndStatus(
                        Long studentId,
                        EnrollmentStatus status);

        EnrollmentResponseDTO updateEnrollment(
                        Long enrollmentId,
                        EnrollmentRequestDTO dto);

        EnrollmentResponseDTO updateStatus(
                        Long enrollmentId,
                        EnrollmentStatus status);

        void deleteEnrollment(Long enrollmentId);

        List<EnrollmentResponseDTO> getEligibleStudents(Long classroomId);

        List<StudentResponseDTO> getStudentsWithoutEnrollments();
}