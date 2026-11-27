package school_project.example.back.Repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import school_project.example.back.Entity.SchoolGrade;
import school_project.example.back.Entity.enums.Grau;

/**
 * Repositório para acesso aos níveis escolares da instituição.
 * Permite consultar etapas por grau e ano letivo.
 */
public interface SchoolGradeRepository
                extends JpaRepository<SchoolGrade, Long> {

        Optional<SchoolGrade> findByGrauAndAno(
                        Grau grau,
                        Integer ano);

        boolean existsByGrauAndAno(
                        Grau grau,
                        Integer ano);

        Page<SchoolGrade> findAll(Pageable pageable);

        Page<SchoolGrade> findByGrauOrAnoContaining(Grau grau, Integer ano, Pageable pageable);
}