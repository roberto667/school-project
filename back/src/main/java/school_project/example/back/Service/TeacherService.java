package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.users.Teacher.TeacherRequestDTO;
import school_project.example.back.DTO.users.Teacher.TeacherResponseDTO;

/**
 * Define o contrato das operações de professor, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface TeacherService {

        TeacherResponseDTO createTeacher(
                        TeacherRequestDTO dto);

        TeacherResponseDTO getTeacher(Long teacherId);

        TeacherResponseDTO getTeacherByMatricula(
                        String matricula);

        TeacherResponseDTO getTeacherByUserId(
                        Long userId);

        Page<TeacherResponseDTO> getAllTeachers(Pageable pageable);

        Page<TeacherResponseDTO> searchTeachers(String search, Pageable pageable);

        List<TeacherResponseDTO> getAllTeachersList();

        TeacherResponseDTO updateTeacher(
                        Long teacherId,
                        TeacherRequestDTO dto);

        TeacherResponseDTO updateTeacherByMatricula(
                        String matricula,
                        TeacherRequestDTO dto);

        void activateTeacher(String matricula);

        void deleteTeacher(Long teacherId);

        void deleteTeacherByMatricula(String matricula);
}