package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.school.Subject.SubjectRequestDTO;
import school_project.example.back.DTO.school.Subject.SubjectResponseDTO;

/**
 * Define o contrato das operações de matéria, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface SubjectService {

    SubjectResponseDTO createSubject(
            SubjectRequestDTO dto);

    SubjectResponseDTO getSubject(Long subjectId);

    SubjectResponseDTO getSubjectByNome(String nome);

    Page<SubjectResponseDTO> getAllSubjects(Pageable pageable);

    Page<SubjectResponseDTO> searchSubjects(String search, Pageable pageable);

    List<SubjectResponseDTO> getAllSubjectsList();

    SubjectResponseDTO updateSubject(
            Long subjectId,
            SubjectRequestDTO dto);

    void deleteSubject(Long subjectId);
}