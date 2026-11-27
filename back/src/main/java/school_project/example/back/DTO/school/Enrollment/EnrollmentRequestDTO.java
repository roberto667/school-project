package school_project.example.back.DTO.school.Enrollment;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import school_project.example.back.Entity.enums.EnrollmentStatus;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
// DTO usado para matricular um aluno em uma turma.
public class EnrollmentRequestDTO {

    // Identificador do aluno que será matriculado.
    @NotNull(message = "O aluno é obrigatório")
    private Long studentId;

    @NotNull(message = "A turma é obrigatória")
    private Long classroomId;

    @NotNull(message = "O status é obrigatório")
    private EnrollmentStatus status;
}