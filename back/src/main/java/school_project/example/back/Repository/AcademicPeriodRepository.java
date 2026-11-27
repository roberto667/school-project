package school_project.example.back.Repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import school_project.example.back.Entity.AcademicPeriod;

/**
 * Repositório para acesso aos períodos letivos da escola.
 * Permite buscar, validar e consultar períodos por número ou nome.
 */
public interface AcademicPeriodRepository
        extends JpaRepository<AcademicPeriod, Long> {

    Optional<AcademicPeriod> findByNumber(Integer number);

    Optional<AcademicPeriod> findByNameIgnoreCase(String name);

    boolean existsByNumber(Integer number);

    Page<AcademicPeriod> findAll(Pageable pageable);

    Page<AcademicPeriod> findByNameContainingIgnoreCaseOrNumberContaining(
            String name, Integer number, Pageable pageable);
}