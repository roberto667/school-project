package school_project.example.back.Service.impl;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import school_project.example.back.DTO.school.SchoolGrade.SchoolGradeRequestDTO;
import school_project.example.back.DTO.school.SchoolGrade.SchoolGradeResponseDTO;
import school_project.example.back.Entity.SchoolGrade;
import school_project.example.back.Entity.enums.Grau;
import school_project.example.back.Exception.DuplicateResourceException;
import school_project.example.back.Exception.InvalidDataException;
import school_project.example.back.Exception.ResourceNotFoundException;
import school_project.example.back.Mapper.SchoolGradeMapper;
import school_project.example.back.Repository.SchoolGradeRepository;
import school_project.example.back.Service.SchoolGradeService;

/**
 * Implementa os casos de uso de grau escolar, aplicando validações de negócio e coordenando as operações de persistência.
 */
@Service
@RequiredArgsConstructor
public class SchoolGradeServiceImpl implements SchoolGradeService {

    private final SchoolGradeRepository schoolGradeRepository;

    @Override
    @Transactional
    public SchoolGradeResponseDTO createSchoolGrade(
            SchoolGradeRequestDTO dto) {

        validateYear(dto.getGrau(), dto.getAno());

        if (schoolGradeRepository.existsByGrauAndAno(
                dto.getGrau(),
                dto.getAno())) {

            throw new DuplicateResourceException(
                    "Esse grau e ano escolar já estão cadastrados.");
        }

        SchoolGrade schoolGrade = SchoolGradeMapper.mapToEntity(dto);

        return SchoolGradeMapper.mapToResponseDTO(
                schoolGradeRepository.save(schoolGrade));
    }

    @Override
    @Transactional(readOnly = true)
    public SchoolGradeResponseDTO getSchoolGrade(Long id) {
        return SchoolGradeMapper.mapToResponseDTO(findGrade(id));
    }

    @Override
    @Transactional(readOnly = true)
    public SchoolGradeResponseDTO getSchoolGrade(
            Grau grau,
            Integer ano) {

        SchoolGrade schoolGrade = schoolGradeRepository
                .findByGrauAndAno(grau, ano)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Grau escolar não encontrado."));

        return SchoolGradeMapper.mapToResponseDTO(schoolGrade);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SchoolGradeResponseDTO> getAllSchoolGrades(Pageable pageable) {

        return schoolGradeRepository
                .findAll(pageable)
                .map(SchoolGradeMapper::mapToResponseDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SchoolGradeResponseDTO> searchSchoolGrades(String search, Pageable pageable) {

        String term = search == null ? "" : search.trim();
        Grau grau = null;
        Integer ano = null;

        // Tenta parsear se for número (para buscar por ano)
        try {
            ano = Integer.parseInt(term);
        } catch (NumberFormatException ignored) {}

        // Tenta parsear como enum (para buscar por grau)
        try {
            grau = Grau.valueOf(term.toUpperCase());
        } catch (IllegalArgumentException ignored) {}

        return schoolGradeRepository
                .findByGrauOrAnoContaining(grau, ano, pageable)
                .map(SchoolGradeMapper::mapToResponseDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SchoolGradeResponseDTO> getAllSchoolGradesList() {

        return schoolGradeRepository.findAll()
                .stream()
                .map(SchoolGradeMapper::mapToResponseDTO)
                .toList();
    }

    @Override
    @Transactional
    public SchoolGradeResponseDTO updateSchoolGrade(
            Long id,
            SchoolGradeRequestDTO dto) {

        SchoolGrade schoolGrade = findGrade(id);

        validateYear(dto.getGrau(), dto.getAno());

        boolean changed = schoolGrade.getGrau() != dto.getGrau()
                || !schoolGrade.getAno().equals(dto.getAno());

        if (changed
                && schoolGradeRepository.existsByGrauAndAno(
                        dto.getGrau(),
                        dto.getAno())) {

            throw new DuplicateResourceException(
                    "Esse grau e ano escolar já estão cadastrados.");
        }

        schoolGrade.setGrau(dto.getGrau());
        schoolGrade.setAno(dto.getAno());

        return SchoolGradeMapper.mapToResponseDTO(
                schoolGradeRepository.save(schoolGrade));
    }

    @Override
    @Transactional
    public void deleteSchoolGrade(Long id) {
        schoolGradeRepository.delete(findGrade(id));
    }

    private SchoolGrade findGrade(Long id) {

        return schoolGradeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Grau escolar não encontrado com id: " + id));
    }

    private void validateYear(Grau grau, Integer ano) {

        if (grau == null || ano == null) {
            throw new InvalidDataException(
                    "Grau e ano são obrigatórios.");
        }

        int max = switch (grau) {
            case FUNDAMENTAL_1 -> 5;
            case FUNDAMENTAL_2 -> 4;
            case MEDIO -> 3;
            case GRADUACAO -> 20;
        };

        if (ano < 1 || ano > max) {
            throw new InvalidDataException(
                    "Ano " + ano + " inválido para " + grau
                            + ". Valores aceitos: 1 a " + max);
        }
    }
}