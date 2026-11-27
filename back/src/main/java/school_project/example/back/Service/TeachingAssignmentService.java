package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.school.TeachingAssignment.TeachingAssignmentRequestDTO;
import school_project.example.back.DTO.school.TeachingAssignment.TeachingAssignmentResponseDTO;

/**
 * Define o contrato das operações de atribuição de ensino, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface TeachingAssignmentService {

    TeachingAssignmentResponseDTO createAssignment(
            TeachingAssignmentRequestDTO dto);

    TeachingAssignmentResponseDTO getAssignment(Long id);

    Page<TeachingAssignmentResponseDTO> getAllAssignments(Pageable pageable);

    Page<TeachingAssignmentResponseDTO> searchAssignments(String search, Pageable pageable);

    List<TeachingAssignmentResponseDTO> getAllAssignmentsList();

    List<TeachingAssignmentResponseDTO> getAssignmentsByTeacher(
            Long teacherId);

    List<TeachingAssignmentResponseDTO> getAssignmentsByClassroom(
            Long classroomId);

    List<TeachingAssignmentResponseDTO> getAssignmentsBySubject(
            Long subjectId);

    void deleteAssignment(Long id);

    TeachingAssignmentResponseDTO updateAssignment(
            Long id,
            TeachingAssignmentRequestDTO dto);
}