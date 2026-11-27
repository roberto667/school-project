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
import school_project.example.back.DTO.school.SchoolGrade.SchoolGradeRequestDTO;
import school_project.example.back.DTO.school.SchoolGrade.SchoolGradeResponseDTO;
import school_project.example.back.Entity.enums.Grau;
import school_project.example.back.Service.SchoolGradeService;

/**
 * Expõe os endpoints HTTP de grau escolar e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/school-grades")
@RequiredArgsConstructor
public class SchoolGradeController {

    private final SchoolGradeService schoolGradeService;

    @PostMapping
    public ResponseEntity<SchoolGradeResponseDTO> create(
            @Valid @RequestBody SchoolGradeRequestDTO dto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(schoolGradeService.createSchoolGrade(dto));
    }

    // =========================
    // GET TODOS (COM PAGINAÇÃO)
    // =========================

    @GetMapping
    public ResponseEntity<Page<SchoolGradeResponseDTO>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(schoolGradeService.getAllSchoolGrades(pageable));
    }

    // =========================
    // BUSCA COM PAGINAÇÃO
    // =========================

    @GetMapping("/search")
    public ResponseEntity<Page<SchoolGradeResponseDTO>> search(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return ResponseEntity.ok(schoolGradeService.searchSchoolGrades(q, pageable));
    }

    // =========================
    // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
    // =========================

    @GetMapping("/all")
    public ResponseEntity<List<SchoolGradeResponseDTO>> getAllList() {

        return ResponseEntity.ok(schoolGradeService.getAllSchoolGradesList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SchoolGradeResponseDTO> get(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                schoolGradeService.getSchoolGrade(id));
    }

    @GetMapping("/by-grade-year")
    public ResponseEntity<SchoolGradeResponseDTO> getByGradeAndYear(
            @RequestParam Grau grau,
            @RequestParam Integer ano) {

        return ResponseEntity.ok(
                schoolGradeService.getSchoolGrade(grau, ano));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SchoolGradeResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody SchoolGradeRequestDTO dto) {

        return ResponseEntity.ok(
                schoolGradeService.updateSchoolGrade(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        schoolGradeService.deleteSchoolGrade(id);

        return ResponseEntity.noContent().build();
    }
}