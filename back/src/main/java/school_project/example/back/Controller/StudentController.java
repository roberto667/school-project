package school_project.example.back.Controller;

import java.security.Principal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import school_project.example.back.DTO.school.Attendance.AttendanceResponseDTO;
import school_project.example.back.DTO.school.Enrollment.EnrollmentResponseDTO;
import school_project.example.back.DTO.school.Grade.GradeResponseDTO;
import school_project.example.back.DTO.users.Student.StudentRequestDTO;
import school_project.example.back.DTO.users.Student.StudentResponseDTO;
import school_project.example.back.Service.AttendanceService;
import school_project.example.back.Service.EnrollmentService;
import school_project.example.back.Service.GradeService;
import school_project.example.back.Service.StudentService;

/**
 * Expõe os endpoints HTTP de aluno e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final EnrollmentService enrollmentService;
    private final GradeService gradeService;
    private final AttendanceService attendanceService;

    @GetMapping("/me")
    public ResponseEntity<StudentResponseDTO> getCurrentStudent(
            Principal principal) {

        return ResponseEntity.ok(
                studentService.getStudentByUserEmail(principal.getName()));
    }

    @GetMapping("/me/enrollments")
    public ResponseEntity<List<EnrollmentResponseDTO>> getCurrentStudentEnrollments(
            Principal principal) {

        StudentResponseDTO student = getCurrentStudentProfile(principal);
        return ResponseEntity.ok(
                enrollmentService.getEnrollmentsByStudent(student.getId()));
    }

    @GetMapping("/me/enrollments/{enrollmentId}/grades")
    public ResponseEntity<List<GradeResponseDTO>> getCurrentStudentGrades(
            Principal principal,
            @PathVariable Long enrollmentId) {

        verifyEnrollmentOwner(principal, enrollmentId);
        return ResponseEntity.ok(
                gradeService.getGradesByEnrollment(enrollmentId));
    }

    @GetMapping("/me/enrollments/{enrollmentId}/attendances")
    public ResponseEntity<List<AttendanceResponseDTO>> getCurrentStudentAttendances(
            Principal principal,
            @PathVariable Long enrollmentId) {

        verifyEnrollmentOwner(principal, enrollmentId);
        return ResponseEntity.ok(
                attendanceService.getAttendancesByEnrollment(enrollmentId));
    }

    private StudentResponseDTO getCurrentStudentProfile(Principal principal) {
        return studentService.getStudentByUserEmail(principal.getName());
    }

    private void verifyEnrollmentOwner(Principal principal, Long enrollmentId) {

        StudentResponseDTO student = getCurrentStudentProfile(principal);
        EnrollmentResponseDTO enrollment =
                enrollmentService.getEnrollment(enrollmentId);

        if (!student.getId().equals(enrollment.getStudent().getId())) {
            throw new AccessDeniedException(
                    "Você não tem permissão para consultar esta matrícula.");
        }
    }

    // =========================
    // CREATE
    // =========================

    @PostMapping
    public ResponseEntity<StudentResponseDTO> createStudent(
            @Valid @RequestBody StudentRequestDTO dto) {

        StudentResponseDTO created = studentService.createStudent(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(created);
    }

    // =========================
    // GET TODOS (COM PAGINAÇÃO)
    // =========================

    @GetMapping
    public ResponseEntity<Page<StudentResponseDTO>> getAllStudents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(studentService.getAllStudents(pageable));
    }

    // =========================
    // BUSCA COM PAGINAÇÃO
    // =========================

    @GetMapping("/search")
    public ResponseEntity<Page<StudentResponseDTO>> searchStudents(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(studentService.searchStudents(q, pageable));
    }

    // =========================
    // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
    // =========================

    @GetMapping("/all")
    public ResponseEntity<List<StudentResponseDTO>> getAllStudentsList() {

        return ResponseEntity.ok(studentService.getAllStudentsList());
    }

    // =========================
    // GET POR ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponseDTO> getStudent(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                studentService.getStudent(id));
    }

    // =========================
    // GET POR MATRÍCULA
    // =========================

    @GetMapping("/matricula/{matricula}")
    public ResponseEntity<StudentResponseDTO> getByMatricula(
            @PathVariable String matricula) {

        return ResponseEntity.ok(
                studentService.getStudentByMatricula(matricula));
    }

    // =========================
    // UPDATE POR ID
    // =========================

    @PutMapping("/{id}")
    public ResponseEntity<StudentResponseDTO> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequestDTO dto) {

        StudentResponseDTO updated = studentService.updateStudent(id, dto);

        return ResponseEntity.ok(updated);
    }

    // =========================
    // UPDATE POR MATRÍCULA
    // =========================

    @PutMapping("/matricula/{matricula}")
    public ResponseEntity<StudentResponseDTO> updateStudentByMatricula(
            @PathVariable String matricula,
            @Valid @RequestBody StudentRequestDTO dto) {

        StudentResponseDTO updated = studentService.updateStudentByMatricula(
                matricula, dto);

        return ResponseEntity.ok(updated);
    }

    // =========================
    // DESATIVAR POR ID
    // =========================

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivateStudent(
            @PathVariable Long id) {

        studentService.deleteStudent(id);

        return ResponseEntity.noContent().build();
    }

    // =========================
    // DESATIVAR POR MATRÍCULA
    // =========================

    @PatchMapping("/matricula/{matricula}/deactivate")
    public ResponseEntity<Void> deactivateStudentByMatricula(
            @PathVariable String matricula) {

        studentService.deleteStudentByMatricula(matricula);

        return ResponseEntity.noContent().build();
    }

    // =========================
    // REATIVAR POR MATRÍCULA
    // =========================

    @PatchMapping("/matricula/{matricula}/activate")
    public ResponseEntity<Void> activateStudent(
            @PathVariable String matricula) {

        studentService.activateStudent(matricula);

        return ResponseEntity.noContent().build();
    }
}