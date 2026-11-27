package school_project.example.back.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import school_project.example.back.Entity.Student;

/**
 * Repositório para acesso aos alunos.
 * Permite buscar estudantes por matrícula e usuário vinculado.
 */
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByMatricula(String matricula);

    Page<Student> findByUserActiveTrue(Pageable pageable);

    Page<Student> findByUserActiveTrueAndUserFirstNameContainingIgnoreCaseOrUserLastNameContainingIgnoreCaseOrMatriculaContainingIgnoreCase(
            String firstName, String lastName, String matricula, Pageable pageable);

    boolean existsByMatricula(String matricula);

    Optional<Student> findByUserId(Long userId);

    Optional<Student> findByUser_Email(String email);

    @Query("""
            SELECT s
            FROM Student s
            WHERE NOT EXISTS (
                SELECT e.id
                FROM Enrollment e
                WHERE e.student.id = s.id
            )
        """)
    List<Student> findStudentsWithoutEnrollments();
}