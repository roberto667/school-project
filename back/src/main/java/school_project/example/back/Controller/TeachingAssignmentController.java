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
import school_project.example.back.DTO.school.TeachingAssignment.TeachingAssignmentRequestDTO;
import school_project.example.back.DTO.school.TeachingAssignment.TeachingAssignmentResponseDTO;
import school_project.example.back.Service.TeachingAssignmentService;

/**
 * Expõe os endpoints HTTP de atribuição de ensino e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/teaching-assignments")
@RequiredArgsConstructor
public class TeachingAssignmentController {

    private final TeachingAssignmentService assignmentService;

    @PostMapping
    public ResponseEntity<TeachingAssignmentResponseDTO> create(
            @Valid @RequestBody TeachingAssignmentRequestDTO dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(assignmentService.createAssignment(dto));
    }

    // =========================
    // GET TODOS (COM PAGINAÇÃO)
    // =========================

    @GetMapping
    public ResponseEntity<Page<TeachingAssignmentResponseDTO>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(assignmentService.getAllAssignments(pageable));
    }

    // =========================
    // BUSCA COM PAGINAÇÃO
    // =========================

    @GetMapping("/search")
    public ResponseEntity<Page<TeachingAssignmentResponseDTO>> search(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(assignmentService.searchAssignments(q, pageable));
    }

    // =========================
    // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
    // =========================

    @GetMapping("/all")
    public ResponseEntity<List<TeachingAssignmentResponseDTO>> getAllList() {

        return ResponseEntity.ok(assignmentService.getAllAssignmentsList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TeachingAssignmentResponseDTO> get(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                assignmentService.getAssignment(id));
    }

    @GetMapping("/teacher/{teacherId}")
    public ResponseEntity<List<TeachingAssignmentResponseDTO>> getByTeacher(@PathVariable Long teacherId) {

        return ResponseEntity.ok(
                assignmentService
                        .getAssignmentsByTeacher(teacherId));
    }

    @GetMapping("/classroom/{classroomId}")
    public ResponseEntity<List<TeachingAssignmentResponseDTO>> getByClassroom(@PathVariable Long classroomId) {

        return ResponseEntity.ok(
                assignmentService
                        .getAssignmentsByClassroom(classroomId));
    }

    @GetMapping("/subject/{subjectId}")
    public ResponseEntity<List<TeachingAssignmentResponseDTO>> getBySubject(@PathVariable Long subjectId) {

        return ResponseEntity.ok(
                assignmentService
                        .getAssignmentsBySubject(subjectId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TeachingAssignmentResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody TeachingAssignmentRequestDTO dto) {

        return ResponseEntity.ok(
                assignmentService.updateAssignment(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        assignmentService.deleteAssignment(id);

        return ResponseEntity.noContent().build();
    }
}