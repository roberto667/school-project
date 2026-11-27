# Entidades JPA e comandos Java/Spring

O nome deste arquivo foi mantido para preservar os links do Obsidian. Aqui estão o modelo de dados do backend e os comandos usados com Maven no PowerShell.

## Modelo atual

| Entidade | Tabela | Função |
|---|---|---|
| `User` | `users` | Conta, e-mail, senha codificada e estado ativo |
| `Student` | `student` | Perfil escolar e matrícula do aluno |
| `Teacher` | `teacher` | Perfil e matrícula profissional |
| `Director` | `director` | Perfil do diretor |
| `SchoolGrade` | `school_grades` | Grau e ano da etapa escolar |
| `Classroom` | `classrooms` | Turma, etapa e ano letivo |
| `Subject` | `subjects` | Disciplina |
| `Enrollment` | `enrollments` | Vínculo entre aluno e turma, com status |
| `TeachingAssignment` | `teaching_assignments` | Vínculo professor/turma/disciplina |
| `AcademicPeriod` | `academic_periods` | Nome e número do período |
| `Grade` | `grades` | Nota e recuperação por matrícula, atribuição e período |
| `Attendance` | `attendance` | Presença por matrícula, atribuição, data e estado |

Uma matrícula pertence a aluno e turma; uma atribuição conecta professor, turma e disciplina. Nota e presença dependem de uma matrícula e atribuição. `AcademicPeriod` não tem uma relação própria com ano letivo. Consulte [[Diagrama do Banco]].

## Tipos enum

- `Grau`: `FUNDAMENTAL_1`, `FUNDAMENTAL_2`, `MEDIO`, `GRADUACAO`.
- `EnrollmentStatus`: `ACTIVE`, `APPROVED`, `FAILED`, `TRANSFERRED`, `CANCELLED`.
- `AttendanceStatus`: `PRESENT`, `ABSENT`, `JUSTIFIED`.

Desativar aluno/professor altera `User.active`; isso é diferente de remover o perfil. Valores de nota são limitados no DTO de request. Veja [[Exemplos de Dados]] para registros fictícios.

## Comandos Maven no Windows

Execute na pasta `back/`. `mvnw.cmd` é o wrapper Maven do projeto:

```powershell
Set-Location .\back
.\mvnw.cmd -version
.\mvnw.cmd test
.\mvnw.cmd clean test
.\mvnw.cmd package
.\mvnw.cmd spring-boot:run
```

- `-version`: verifica Maven/Java disponíveis.
- `test`: compila e roda os testes.
- `clean`: remove artefatos anteriores em `target/`; não apaga o banco.
- `package`: gera o JAR em `target/`.
- `spring-boot:run`: inicia a API local; precisa de banco e variáveis de ambiente.

No PowerShell, use `.\mvnw.cmd` (com `.\`); esse formato difere dos exemplos de shell Linux/macOS, normalmente `./mvnw`.

## Aprendendo uma alteração

Para criar uma funcionalidade: defina requisitos → modele Entity → crie DTO validado → Repository → Service com regra → Mapper → Controller → Security → teste → serviço/tela frontend → documentação. Leia [[Como funciona o processo do Java Spring]] e [[Guia do Backend]] para explicação completa.
