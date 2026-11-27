package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.school.Classroom.ClassroomRequestDTO;
import school_project.example.back.DTO.school.Classroom.ClassroomResponseDTO;

/**
 * Define o contrato das operações de turma, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface ClassroomService {

    ClassroomResponseDTO createClassroom(
            ClassroomRequestDTO dto);

    ClassroomResponseDTO getClassroom(Long classroomId);

    Page<ClassroomResponseDTO> getAllClassrooms(Pageable pageable);

    Page<ClassroomResponseDTO> searchClassrooms(String search, Pageable pageable);

    List<ClassroomResponseDTO> getAllClassroomsList();

    List<ClassroomResponseDTO> getClassroomsByAcademicYear(
            Integer academicYear);

    List<ClassroomResponseDTO> getClassroomsBySchoolGrade(
            Long schoolGradeId);

    List<ClassroomResponseDTO> getClassroomsBySchoolGradeAndAcademicYear(
            Long schoolGradeId,
            Integer academicYear);

    ClassroomResponseDTO updateClassroom(
            Long classroomId,
            ClassroomRequestDTO dto);

    void deleteClassroom(Long classroomId);
}