package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.school.SchoolGrade.SchoolGradeRequestDTO;
import school_project.example.back.DTO.school.SchoolGrade.SchoolGradeResponseDTO;
import school_project.example.back.Entity.enums.Grau;

/**
 * Define o contrato das operações de grau escolar, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface SchoolGradeService {

    SchoolGradeResponseDTO createSchoolGrade(
            SchoolGradeRequestDTO dto);

    SchoolGradeResponseDTO getSchoolGrade(Long id);

    SchoolGradeResponseDTO getSchoolGrade(
            Grau grau,
            Integer ano);

    Page<SchoolGradeResponseDTO> getAllSchoolGrades(Pageable pageable);

    Page<SchoolGradeResponseDTO> searchSchoolGrades(String search, Pageable pageable);

    List<SchoolGradeResponseDTO> getAllSchoolGradesList();

    SchoolGradeResponseDTO updateSchoolGrade(
            Long id,
            SchoolGradeRequestDTO dto);

    void deleteSchoolGrade(Long id);
}