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
import school_project.example.back.DTO.users.Teacher.TeacherRequestDTO;
import school_project.example.back.DTO.users.Teacher.TeacherResponseDTO;
import school_project.example.back.Service.TeacherService;

/**
 * Expõe os endpoints HTTP de professor e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/teachers")
@RequiredArgsConstructor
public class TeacherController {

    private final TeacherService teacherService;

    @PostMapping
    public ResponseEntity<TeacherResponseDTO> createTeacher(
            @Valid @RequestBody TeacherRequestDTO dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(teacherService.createTeacher(dto));
    }

    // =========================
    // GET TODOS (COM PAGINAÇÃO)
    // =========================

    @GetMapping
    public ResponseEntity<Page<TeacherResponseDTO>> getAllTeachers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(teacherService.getAllTeachers(pageable));
    }

    // =========================
    // BUSCA COM PAGINAÇÃO
    // =========================

    @GetMapping("/search")
    public ResponseEntity<Page<TeacherResponseDTO>> searchTeachers(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(teacherService.searchTeachers(q, pageable));
    }

    // =========================
    // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
    // =========================

    @GetMapping("/all")
    public ResponseEntity<List<TeacherResponseDTO>> getAllTeachersList() {

        return ResponseEntity.ok(teacherService.getAllTeachersList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TeacherResponseDTO> getTeacher(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                teacherService.getTeacher(id));
    }

    @GetMapping("/matricula/{matricula}")
    public ResponseEntity<TeacherResponseDTO> getByMatricula(
            @PathVariable String matricula) {

        return ResponseEntity.ok(
                teacherService.getTeacherByMatricula(matricula));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<TeacherResponseDTO> getByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                teacherService.getTeacherByUserId(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TeacherResponseDTO> updateTeacher(
            @PathVariable Long id,
            @Valid @RequestBody TeacherRequestDTO dto) {

        TeacherResponseDTO updated = teacherService.updateTeacher(id, dto);

        return ResponseEntity.ok(updated);
    }

    @PutMapping("/matricula/{matricula}")
    public ResponseEntity<TeacherResponseDTO> updateTeacherByMatricula(
            @PathVariable String matricula,
            @Valid @RequestBody TeacherRequestDTO dto) {

        TeacherResponseDTO updated = teacherService.updateTeacherByMatricula(
                matricula,
                dto);

        return ResponseEntity.ok(updated);
    }

    // =========================
    // DESATIVAR POR ID
    // =========================

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<Void> deactivateStudent(
            @PathVariable Long id) {

        teacherService.deleteTeacher(id);

        return ResponseEntity.noContent().build();
    }

    // =========================
    // DESATIVAR POR MATRÍCULA
    // =========================

    @PatchMapping("/matricula/{matricula}/deactivate")
    public ResponseEntity<Void> deactivateStudentByMatricula(
            @PathVariable String matricula) {

        teacherService.deleteTeacherByMatricula(matricula);

        return ResponseEntity.noContent().build();
    }

    // =========================
    // REATIVAR POR MATRÍCULA
    // =========================

    @PatchMapping("/matricula/{matricula}/activate")
    public ResponseEntity<Void> activateStudent(
            @PathVariable String matricula) {

        teacherService.activateTeacher(matricula);

        return ResponseEntity.noContent().build();
    }
}