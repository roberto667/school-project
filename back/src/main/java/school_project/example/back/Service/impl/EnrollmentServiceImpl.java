package school_project.example.back.Service.impl;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import school_project.example.back.DTO.school.Enrollment.EnrollmentRequestDTO;
import school_project.example.back.DTO.school.Enrollment.EnrollmentResponseDTO;
import school_project.example.back.DTO.users.Student.StudentResponseDTO;
import school_project.example.back.Entity.Classroom;
import school_project.example.back.Entity.Enrollment;
import school_project.example.back.Entity.Student;
import school_project.example.back.Entity.enums.EnrollmentStatus;
import school_project.example.back.Exception.DuplicateResourceException;
import school_project.example.back.Exception.ResourceNotFoundException;
import school_project.example.back.Mapper.EnrollmentMapper;
import school_project.example.back.Mapper.StudentMapper;
import school_project.example.back.Repository.ClassroomRepository;
import school_project.example.back.Repository.EnrollmentRepository;
import school_project.example.back.Repository.SchoolGradeRepository;
import school_project.example.back.Repository.StudentRepository;
import school_project.example.back.Service.EnrollmentService;
import school_project.example.back.Entity.SchoolGrade;
import school_project.example.back.Entity.enums.Grau;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Implementa os casos de uso de matrícula, aplicando validações de negócio e coordenando as operações de persistência.
 */
@Service
@RequiredArgsConstructor
public class EnrollmentServiceImpl implements EnrollmentService {

        private final EnrollmentRepository enrollmentRepository;
        private final StudentRepository studentRepository;
        private final ClassroomRepository classroomRepository;
        private final SchoolGradeRepository schoolGradeRepository;

        @Override
        @Transactional
        public EnrollmentResponseDTO createEnrollment(
                        EnrollmentRequestDTO dto) {

                Student student = findStudent(dto.getStudentId());
                Classroom classroom = findClassroom(dto.getClassroomId());

                validateEnrollment(
                                student.getId(),
                                classroom.getId(),
                                dto.getStatus(),
                                null);

                Enrollment enrollment = EnrollmentMapper.mapToEntity(
                                dto,
                                student,
                                classroom);

                enrollment.setStatus(dto.getStatus());

                return EnrollmentMapper.mapToResponseDTO(
                                enrollmentRepository.save(enrollment));
        }

        @Override
        @Transactional(readOnly = true)
        public EnrollmentResponseDTO getEnrollment(Long id) {

                return EnrollmentMapper.mapToResponseDTO(findEnrollment(id));
        }

        @Override
        @Transactional(readOnly = true)
        public Page<EnrollmentResponseDTO> getAllEnrollments(Pageable pageable) {

                return enrollmentRepository
                                .findAll(pageable)
                                .map(EnrollmentMapper::mapToResponseDTO);
        }

        @Override
        @Transactional(readOnly = true)
        public Page<EnrollmentResponseDTO> searchEnrollments(String search, Pageable pageable) {

                String term = search == null ? "" : search.trim();

                return enrollmentRepository
                                .findByStudent_User_FirstNameContainingIgnoreCaseOrStudent_User_LastNameContainingIgnoreCaseOrStudent_MatriculaContainingIgnoreCase(
                                        term, term, term, pageable)
                                .map(EnrollmentMapper::mapToResponseDTO);
        }

        @Override
        @Transactional(readOnly = true)
        public List<EnrollmentResponseDTO> getAllEnrollmentsList() {

                return enrollmentRepository.findAll()
                                .stream()
                                .map(EnrollmentMapper::mapToResponseDTO)
                                .toList();
        }

        @Override
        @Transactional(readOnly = true)
        public List<EnrollmentResponseDTO> getEnrollmentsByStudent(
                        Long studentId) {

                return enrollmentRepository.findByStudentId(studentId)
                                .stream()
                                .map(EnrollmentMapper::mapToResponseDTO)
                                .toList();
        }

        @Override
        @Transactional(readOnly = true)
        public List<EnrollmentResponseDTO> getEnrollmentsByClassroom(
                        Long classroomId) {

                return enrollmentRepository.findByClassroomId(classroomId)
                                .stream()
                                .map(EnrollmentMapper::mapToResponseDTO)
                                .toList();
        }

        @Override
        @Transactional(readOnly = true)
        public List<EnrollmentResponseDTO> getEnrollmentsByStudentAndStatus(
                        Long studentId,
                        EnrollmentStatus status) {

                return enrollmentRepository
                                .findByStudentIdAndStatus(studentId, status)
                                .stream()
                                .map(EnrollmentMapper::mapToResponseDTO)
                                .toList();
        }

        @Override
        @Transactional
        public EnrollmentResponseDTO updateEnrollment(
                        Long id,
                        EnrollmentRequestDTO dto) {

                Enrollment enrollment = findEnrollment(id);

                Student student = findStudent(dto.getStudentId());
                Classroom classroom = findClassroom(dto.getClassroomId());

                validateEnrollment(
                                student.getId(),
                                classroom.getId(),
                                dto.getStatus(),
                                id);

                enrollment.setStudent(student);
                enrollment.setClassroom(classroom);
                enrollment.setStatus(dto.getStatus());

                return EnrollmentMapper.mapToResponseDTO(
                                enrollmentRepository.save(enrollment));
        }

        @Override
        @Transactional
        public EnrollmentResponseDTO updateStatus(
                        Long id,
                        EnrollmentStatus status) {

                Enrollment enrollment = findEnrollment(id);

                validateEnrollment(
                                enrollment.getStudent().getId(),
                                enrollment.getClassroom().getId(),
                                status,
                                id);

                enrollment.setStatus(status);

                return EnrollmentMapper.mapToResponseDTO(
                                enrollmentRepository.save(enrollment));
        }

        @Override
        @Transactional
        public void deleteEnrollment(Long id) {

                Enrollment enrollment = findEnrollment(id);

                enrollmentRepository.delete(enrollment);
        }

        private void validateEnrollment(
                        Long studentId,
                        Long classroomId,
                        EnrollmentStatus status,
                        Long enrollmentId) {

                if (status == null) {
                        throw new IllegalArgumentException(
                                        "O status da matrícula é obrigatório.");
                }

                // Impede duplicidade de aluno e turma.
                enrollmentRepository.findByStudentIdAndClassroomId(
                                studentId,
                                classroomId)
                                .filter(existing -> !existing.getId().equals(enrollmentId))
                                .ifPresent(existing -> {
                                        throw new DuplicateResourceException(
                                                        "O aluno já possui um registro de matrícula nessa turma.");
                                });

                // Um aluno só pode possuir uma matrícula ativa.
                if (status == EnrollmentStatus.ACTIVE) {

                        boolean hasAnotherActiveEnrollment;

                        if (enrollmentId == null) {
                                hasAnotherActiveEnrollment = enrollmentRepository.existsByStudentIdAndStatus(
                                                studentId,
                                                EnrollmentStatus.ACTIVE);
                        } else {
                                hasAnotherActiveEnrollment = enrollmentRepository.existsByStudentIdAndStatusAndIdNot(
                                                studentId,
                                                EnrollmentStatus.ACTIVE,
                                                enrollmentId);
                        }

                        if (hasAnotherActiveEnrollment) {
                                throw new DuplicateResourceException(
                                                "O aluno já possui outra matrícula ativa.");
                        }
                }
        }

        private Student findStudent(Long id) {

                return studentRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Aluno não encontrado com id: " + id));
        }

        private Classroom findClassroom(Long id) {

                return classroomRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Turma não encontrada com id: " + id));
        }

        private Enrollment findEnrollment(Long id) {

                return enrollmentRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Matrícula escolar não encontrada com id: " + id));
        }

        @Override
        @Transactional(readOnly = true)
        public List<EnrollmentResponseDTO> getEligibleStudents(
                        Long classroomId) {

                // Turma para a qual o diretor deseja alocar alunos.
                Classroom targetClassroom = classroomRepository
                                .findById(classroomId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Turma não encontrada."));

                SchoolGrade targetGrade = targetClassroom.getSchoolGrade();

                Integer previousAcademicYear = targetClassroom.getAcademicYear() - 1;

                // Busca somente resultados finais do ano anterior.
                List<Enrollment> previousEnrollments = enrollmentRepository
                                .findByClassroom_AcademicYearAndStatusIn(
                                                previousAcademicYear,
                                                List.of(
                                                                EnrollmentStatus.APPROVED,
                                                                EnrollmentStatus.FAILED));

                // Evita que o mesmo aluno apareça mais de uma vez.
                Map<Long, EnrollmentResponseDTO> eligibleStudents = new LinkedHashMap<>();

                for (Enrollment previousEnrollment : previousEnrollments) {

                        Student student = previousEnrollment.getStudent();

                        // Não apresenta aluno que já possui matrícula ativa.
                        if (enrollmentRepository.existsByStudentIdAndStatus(
                                        student.getId(),
                                        EnrollmentStatus.ACTIVE)) {
                                continue;
                        }

                        SchoolGrade expectedGrade = getExpectedGrade(
                                        previousEnrollment);

                        if (expectedGrade == null) {
                                continue;
                        }

                        // Compara o grau e o ano escolar esperado com a turma destino.
                        boolean matches = expectedGrade.getGrau() == targetGrade.getGrau()
                                        && expectedGrade.getAno().equals(targetGrade.getAno());

                        if (matches) {
                                eligibleStudents.putIfAbsent(
                                                student.getId(),
                                                EnrollmentMapper.mapToResponseDTO(
                                                                previousEnrollment));
                        }
                }

                return new ArrayList<>(eligibleStudents.values());
        }

        /**
         * Determina o ano escolar para o qual o aluno pode avançar.
         *
         * FAILED: permanece no mesmo ano.
         * APPROVED: avança um ano.
         */
        private SchoolGrade getExpectedGrade(
                        Enrollment previousEnrollment) {

                SchoolGrade previousGrade = previousEnrollment.getClassroom().getSchoolGrade();

                if (previousEnrollment.getStatus() == EnrollmentStatus.FAILED) {
                        return previousGrade;
                }

                if (previousEnrollment.getStatus() != EnrollmentStatus.APPROVED) {
                        return null;
                }

                Grau grau = previousGrade.getGrau();
                Integer ano = previousGrade.getAno();

                Grau nextGrau = grau;
                Integer nextAno = ano + 1;

                switch (grau) {

                        case FUNDAMENTAL_1:

                                if (ano >= 5) {
                                        nextGrau = Grau.FUNDAMENTAL_2;
                                        nextAno = 1;
                                }

                                break;

                        case FUNDAMENTAL_2:

                                if (ano >= 4) {
                                        nextGrau = Grau.MEDIO;
                                        nextAno = 1;
                                }

                                break;

                        case MEDIO:

                                // O aluno concluiu o Ensino Médio.
                                if (ano >= 3) {
                                        return null;
                                }

                                break;

                        case GRADUACAO:

                                // A duração depende do curso.
                                nextAno = ano + 1;
                                break;
                }

                return schoolGradeRepository
                                .findByGrauAndAno(nextGrau, nextAno)
                                .orElse(null);
        }

        @Override
        @Transactional(readOnly = true)
        public List<StudentResponseDTO> getStudentsWithoutEnrollments() {
                return studentRepository.findStudentsWithoutEnrollments()
                                .stream()
                                .map(StudentMapper::mapToResponseDTO)
                                .toList();
        }
}