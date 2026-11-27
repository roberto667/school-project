package school_project.example.back.Service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import school_project.example.back.DTO.school.AcademicPeriod.AcademicPeriodRequestDTO;
import school_project.example.back.DTO.school.AcademicPeriod.AcademicPeriodResponseDTO;

/**
 * Define o contrato das operações de período acadêmico, mantendo as regras de negócio independentes dos endpoints HTTP.
 */
public interface AcademicPeriodService {

    AcademicPeriodResponseDTO createPeriod(
            AcademicPeriodRequestDTO dto);

    AcademicPeriodResponseDTO getPeriod(Long periodId);

    AcademicPeriodResponseDTO getPeriodByNumber(
            Integer number);

    Page<AcademicPeriodResponseDTO> getAllPeriods(Pageable pageable);

    Page<AcademicPeriodResponseDTO> searchPeriods(String search, Pageable pageable);

    List<AcademicPeriodResponseDTO> getAllPeriodsList();

    AcademicPeriodResponseDTO updatePeriod(
            Long periodId,
            AcademicPeriodRequestDTO dto);

    void deletePeriod(Long periodId);
}