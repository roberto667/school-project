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
import school_project.example.back.DTO.school.Subject.SubjectRequestDTO;
import school_project.example.back.DTO.school.Subject.SubjectResponseDTO;
import school_project.example.back.Service.SubjectService;

/**
 * Expõe os endpoints HTTP de matéria e encaminha as operações à camada de serviço.
 */
@RestController
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
public class SubjectController {

        private final SubjectService subjectService;

        @PostMapping
        public ResponseEntity<SubjectResponseDTO> create(
                        @Valid @RequestBody SubjectRequestDTO dto) {

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(subjectService.createSubject(dto));
        }

        // =========================
        // GET TODOS (COM PAGINAÇÃO)
        // =========================

        @GetMapping
        public ResponseEntity<Page<SubjectResponseDTO>> getAll(
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size,
                        @RequestParam(defaultValue = "id") String sortBy,
                        @RequestParam(defaultValue = "asc") String sortDir) {

                Sort sort = sortDir.equalsIgnoreCase("desc")
                                ? Sort.by(sortBy).descending()
                                : Sort.by(sortBy).ascending();

                Pageable pageable = PageRequest.of(page, size, sort);

                return ResponseEntity.ok(subjectService.getAllSubjects(pageable));
        }

        // =========================
        // BUSCA COM PAGINAÇÃO
        // =========================

        @GetMapping("/search")
        public ResponseEntity<Page<SubjectResponseDTO>> search(
                        @RequestParam(required = false) String q,
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size,
                        @RequestParam(defaultValue = "id") String sortBy,
                        @RequestParam(defaultValue = "asc") String sortDir) {

                Sort sort = sortDir.equalsIgnoreCase("desc")
                                ? Sort.by(sortBy).descending()
                                : Sort.by(sortBy).ascending();

                Pageable pageable = PageRequest.of(page, size, sort);

                return ResponseEntity.ok(subjectService.searchSubjects(q, pageable));
        }

        // =========================
        // GET TODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
        // =========================

        @GetMapping("/all")
        public ResponseEntity<List<SubjectResponseDTO>> getAllList() {

                return ResponseEntity.ok(subjectService.getAllSubjectsList());
        }

        @GetMapping("/{id}")
        public ResponseEntity<SubjectResponseDTO> get(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                subjectService.getSubject(id));
        }

        @GetMapping("/name/{nome}")
        public ResponseEntity<SubjectResponseDTO> getByNome(
                        @PathVariable String nome) {

                return ResponseEntity.ok(
                                subjectService.getSubjectByNome(nome));
        }

        @PutMapping("/{id}")
        public ResponseEntity<SubjectResponseDTO> update(
                        @PathVariable Long id,
                        @Valid @RequestBody SubjectRequestDTO dto) {

                return ResponseEntity.ok(
                                subjectService.updateSubject(id, dto));
        }

        @DeleteMapping("/{id}")
        public ResponseEntity<Void> delete(
                        @PathVariable Long id) {

                subjectService.deleteSubject(id);

                return ResponseEntity.noContent().build();
        }
}