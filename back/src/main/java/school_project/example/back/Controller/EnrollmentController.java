package school_project.example.back.Controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import school_project.example.back.DTO.school.Enrollment.EnrollmentRequestDTO;
import school_project.example.back.DTO.school.Enrollment.EnrollmentResponseDTO;
import school_project.example.back.DTO.users.Student.StudentResponseDTO;
import school_project.example.back.Entity.enums.EnrollmentStatus;
import school_project.example.back.Service.EnrollmentService;

/**
 * Expõe os endpoints HTTP de matrícula e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

        private final EnrollmentService enrollmentService;

        @PostMapping
        public ResponseEntity<EnrollmentResponseDTO> create(
                        @Valid @RequestBody EnrollmentRequestDTO dto) {

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(enrollmentService.createEnrollment(dto));
        }

        // =========================
        // GET TODOS (COM PAGINAÇÃO)
        // =========================

        @GetMapping
        public ResponseEntity<Page<EnrollmentResponseDTO>> getAll(
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size,
                        @RequestParam(defaultValue = "id") String sortBy,
                        @RequestParam(defaultValue = "asc") String sortDir) {

                Sort sort = sortDir.equalsIgnoreCase("desc")
                                ? Sort.by(sortBy).descending()
                                : Sort.by(sortBy).ascending();

                Pageable pageable = PageRequest.of(page, size, sort);

                return ResponseEntity.ok(enrollmentService.getAllEnrollments(pageable));
        }

        // =========================
        // BUSCA COM PAGINAÇÃO
        // =========================

        @GetMapping("/search")
        public ResponseEntity<Page<EnrollmentResponseDTO>> search(
                        @RequestParam(required = false) String q,
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size,
                        @RequestParam(defaultValue = "id") String sortBy,
                        @RequestParam(defaultValue = "asc") String sortDir) {

                Sort sort = sortDir.equalsIgnoreCase("desc")
                                ? Sort.by(sortBy).descending()
                                : Sort.by(sortBy).ascending();

                Pageable pageable = PageRequest.of(page, size, sort);

                return ResponseEntity.ok(enrollmentService.searchEnrollments(q, pageable));
        }

        // =========================
        // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
        // =========================

        @GetMapping("/all")
        public ResponseEntity<List<EnrollmentResponseDTO>> getAllList() {

                return ResponseEntity.ok(enrollmentService.getAllEnrollmentsList());
        }

        @GetMapping("/{id}")
        public ResponseEntity<EnrollmentResponseDTO> get(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                enrollmentService.getEnrollment(id));
        }

        @GetMapping("/student/{studentId}")
        public ResponseEntity<List<EnrollmentResponseDTO>> getByStudent(
                        @PathVariable Long studentId) {

                return ResponseEntity.ok(
                                enrollmentService.getEnrollmentsByStudent(studentId));
        }

        @GetMapping("/classroom/{classroomId}")
        public ResponseEntity<List<EnrollmentResponseDTO>> getByClassroom(
                        @PathVariable Long classroomId) {

                return ResponseEntity.ok(
                                enrollmentService.getEnrollmentsByClassroom(classroomId));
        }

        @GetMapping("/student/{studentId}/status/{status}")
        public ResponseEntity<List<EnrollmentResponseDTO>> getByStudentAndStatus(
                        @PathVariable Long studentId,
                        @PathVariable EnrollmentStatus status) {

                return ResponseEntity.ok(
                                enrollmentService.getEnrollmentsByStudentAndStatus(
                                                studentId,
                                                status));
        }

        // Alterar aluno, turma e status.
        @PutMapping("/{id}")
        public ResponseEntity<EnrollmentResponseDTO> update(
                        @PathVariable Long id,
                        @Valid @RequestBody EnrollmentRequestDTO dto) {

                return ResponseEntity.ok(
                                enrollmentService.updateEnrollment(id, dto));
        }

        // Alterar somente o status.
        @PutMapping("/{id}/status")
        public ResponseEntity<EnrollmentResponseDTO> updateStatus(
                        @PathVariable Long id,
                        @RequestParam EnrollmentStatus status) {

                return ResponseEntity.ok(
                                enrollmentService.updateStatus(id, status));
        }

        @DeleteMapping("/{id}")
        public ResponseEntity<Void> delete(
                        @PathVariable Long id) {

                enrollmentService.deleteEnrollment(id);

                return ResponseEntity.noContent().build();
        }

        @GetMapping("/eligible")
        public ResponseEntity<List<EnrollmentResponseDTO>> getEligibleStudents(
                        @RequestParam Long classroomId) {

                return ResponseEntity.ok(
                                enrollmentService.getEligibleStudents(classroomId));
        }

        @GetMapping("/without-history")
        public ResponseEntity<List<StudentResponseDTO>> getStudentsWithoutEnrollments() {
                return ResponseEntity.ok(
                                enrollmentService.getStudentsWithoutEnrollments());
        }
}