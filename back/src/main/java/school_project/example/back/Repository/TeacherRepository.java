package school_project.example.back.Repository;

import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import school_project.example.back.Entity.Teacher;

/**
 * Repositório para acesso aos professores.
 * Permite buscar professores por matrícula e usuário vinculado.
 */
public interface TeacherRepository extends JpaRepository<Teacher, Long> {

    Optional<Teacher> findByMatricula(String matricula);

    Page<Teacher> findByUserActiveTrue(Pageable pageable);

    Page<Teacher> findByUserActiveTrueAndUserFirstNameContainingIgnoreCaseOrUserLastNameContainingIgnoreCaseOrMatriculaContainingIgnoreCase(
            String firstName, String lastName, String matricula, Pageable pageable);

    boolean existsByMatricula(String matricula);

    Optional<Teacher> findByUserId(Long userId);
}