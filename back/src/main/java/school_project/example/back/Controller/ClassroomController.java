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
import school_project.example.back.DTO.school.Classroom.ClassroomRequestDTO;
import school_project.example.back.DTO.school.Classroom.ClassroomResponseDTO;
import school_project.example.back.Service.ClassroomService;

/**
 * Expõe os endpoints HTTP de turma e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/classrooms")
@RequiredArgsConstructor
public class ClassroomController {

    private final ClassroomService classroomService;

    @PostMapping
    public ResponseEntity<ClassroomResponseDTO> create(
            @Valid @RequestBody ClassroomRequestDTO dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(classroomService.createClassroom(dto));
    }

    // =========================
    // GET TODOS (COM PAGINAÇÃO)
    // =========================

    @GetMapping
    public ResponseEntity<Page<ClassroomResponseDTO>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(classroomService.getAllClassrooms(pageable));
    }

    // =========================
    // BUSCA COM PAGINAÇÃO
    // =========================

    @GetMapping("/search")
    public ResponseEntity<Page<ClassroomResponseDTO>> search(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(classroomService.searchClassrooms(q, pageable));
    }

    // =========================
    // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
    // =========================

    @GetMapping("/all")
    public ResponseEntity<List<ClassroomResponseDTO>> getAllList() {

        return ResponseEntity.ok(classroomService.getAllClassroomsList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClassroomResponseDTO> get(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                classroomService.getClassroom(id));
    }

    @GetMapping("/year/{academicYear}")
    public ResponseEntity<List<ClassroomResponseDTO>> getByYear(
            @PathVariable Integer academicYear) {

        return ResponseEntity.ok(
                classroomService
                        .getClassroomsByAcademicYear(academicYear));
    }

    @GetMapping("/school-grade/{schoolGradeId}")
    public ResponseEntity<List<ClassroomResponseDTO>> getBySchoolGrade(
            @PathVariable Long schoolGradeId) {

        return ResponseEntity.ok(
                classroomService
                        .getClassroomsBySchoolGrade(schoolGradeId));
    }

    @GetMapping("/by-grade-year")
    public ResponseEntity<List<ClassroomResponseDTO>> getByGradeAndYear(
            @RequestParam Long schoolGradeId,
            @RequestParam Integer academicYear) {

        return ResponseEntity.ok(
                classroomService
                        .getClassroomsBySchoolGradeAndAcademicYear(
                                schoolGradeId,
                                academicYear));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClassroomResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody ClassroomRequestDTO dto) {

        return ResponseEntity.ok(
                classroomService.updateClassroom(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        classroomService.deleteClassroom(id);

        return ResponseEntity.noContent().build();
    }
}