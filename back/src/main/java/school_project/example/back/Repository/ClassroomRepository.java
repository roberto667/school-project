package school_project.example.back.Repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import school_project.example.back.Entity.Classroom;

/**
 * Repositório para acesso às turmas da escola.
 * Permite localizar turmas por ano letivo e nível escolar.
 */
public interface ClassroomRepository
        extends JpaRepository<Classroom, Long> {

    List<Classroom> findByAcademicYear(Integer academicYear);

    List<Classroom> findBySchoolGradeId(Long schoolGradeId);

    List<Classroom> findBySchoolGradeIdAndAcademicYear(
            Long schoolGradeId,
            Integer academicYear);

    Page<Classroom> findAll(Pageable pageable);

    Page<Classroom> findByNameContainingIgnoreCaseOrSchoolGradeId(
            String name, Long schoolGradeId, Pageable pageable);

    boolean existsByNameIgnoreCaseAndSchoolGradeIdAndAcademicYear(
            String name,
            Long schoolGradeId,
            Integer academicYear);
}