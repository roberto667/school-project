# Frequência

`Attendance` registra a presença de um aluno matriculado em uma aula/atribuição de ensino, em uma data.

| id | enrollment_id | teaching_assignment_id | date | status |
|---:|---:|---:|---|---|
| 1 | 1 | 1 | 2026-09-15 | PRESENT |
| 2 | 1 | 1 | 2026-09-16 | ABSENT |
| 3 | 1 | 2 | 2026-09-17 | JUSTIFIED |

Valores válidos de `status`: `PRESENT`, `ABSENT` e `JUSTIFIED`. A data é `LocalDate` (`YYYY-MM-DD`).

## API

O recurso usa o prefixo `/api/attendances`. Há operações para criar, listar, buscar por ID, matrícula e atribuição, contar registros, atualizar e excluir. O DTO de escrita requer `enrollmentId`, `teachingAssignmentId`, `date` e `status`.

As rotas gerais de leitura ficam disponíveis a professor/diretor. O aluno consulta apenas seus próprios registros por `GET /api/students/me/enrollments/{enrollmentId}/attendances`; o backend valida a matrícula contra a sessão. Operações de escrita são restritas a professor.

A área do professor registra e atualiza chamada; a área do aluno exibe seus registros e resumo de frequência. Consulte [[Guia do Backend]] e [[Guia do Frontend]].
