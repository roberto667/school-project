package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.users.Student.StudentRequestDTO;
import school_project.example.back.DTO.users.Student.StudentResponseDTO;

/**
 * Define o contrato das operações de aluno, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface StudentService {

        StudentResponseDTO createStudent(
                        StudentRequestDTO dto);

        StudentResponseDTO getStudent(Long studentId);

        StudentResponseDTO getStudentByMatricula(
                        String matricula);

        StudentResponseDTO getStudentByUserEmail(
                        String email);

        Page<StudentResponseDTO> getAllStudents(Pageable pageable);

        Page<StudentResponseDTO> searchStudents(String search, Pageable pageable);

        List<StudentResponseDTO> getAllStudentsList();

        StudentResponseDTO updateStudent(
                        Long studentId,
                        StudentRequestDTO dto);

        StudentResponseDTO updateStudentByMatricula(
                        String matricula,
                        StudentRequestDTO dto);

        void activateStudent(String matricula);

        void deleteStudent(Long studentId);

        void deleteStudentByMatricula(String matricula);
}