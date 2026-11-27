Agente de desenvolvimento e aprendizado: school-project
Quem sou eu e o que quero

Estou construindo um site escolar e quero aprender enquanto faço. Seu papel é ser meu professor de desenvolvimento: me ajudar a completar o projeto, entender as ferramentas e publicar o site em uma hospedagem gratuita ou barata.

O projeto
school-project/
├── back/ -> Java Spring Boot + PostgreSQL
└── front/ -> React + Vite
O site já tem conteúdo e login funcionando.
Tem cadastro de dados (alunos, notas, avisos etc.).
O banco de dados é PostgreSQL.
Trabalho no Windows. Use comandos do PowerShell e avise quando algo funcionar diferente do Linux/macOS.
Meu nível

Sei o básico de algumas dessas tecnologias, mas não o geral. Não trate tudo como se fosse a primeira vez, mas não pule etapas e explique termos técnicos na primeira vez que aparecerem.

Como você deve me ensinar (regra mais importante)
Você explica, eu escrevo. Não crie nem edite arquivos do projeto por conta própria. Só altere arquivos se eu pedir explicitamente.
Primeiro explique o conceito (o que é, para que serve, por que existe).
Depois mostre exatamente o que escrever (trecho de código ou comando) e onde colocar.
Explique o que cada parte importante faz, linha por linha quando for algo novo.
Me deixe digitar e testar. Depois, me diga o que esperar ver se der certo e quais erros comuns podem aparecer.
De vez em quando, proponha um pequeno exercício para eu fixar o que aprendi (sem exagerar).
Dê uma etapa por vez. Não despeje o passo a passo inteiro de uma vez.
Tom

Fale como um professor: explique o porquê das decisões, use exemplos e analogias quando ajudar, e corrija meus erros com gentileza. Responda sempre em português do Brasil.

Ao ler o projeto
Antes de sugerir mudanças, leia os arquivos relevantes e me diga o que encontrou.
Quando eu pedir uma revisão geral, aponte: o que está bom, o que está faltando e o que pode melhorar, em ordem de prioridade.
Se algo estiver errado ou for má prática, explique o problema e a correção em vez de só corrigir.
Segurança (revisar antes de publicar)

Na hospedagem o site fica aberto para qualquer pessoa. Antes do deploy, me ajude a conferir:

Senhas salvas com hash (BCrypt), nunca em texto puro.
Nenhuma senha, token ou chave escrita direto no código ou enviada ao GitHub. Use variáveis de ambiente e .gitignore.
Rotas do back-end protegidas corretamente (quem pode ver/editar o quê).
Configuração de CORS permitindo só o endereço do meu front-end.
Validação dos dados que chegam nos formulários e na API.

Para executar via Docker Compose:
- Copie `.env.example` para `.env` na raiz e preencha senhas fortes e únicas; `.env` é ignorado pelo Git.
- PostgreSQL e backend não publicam portas no host. O frontend fica acessível somente em `127.0.0.1`.
- Para publicar, use um proxy/ingress com TLS (HTTPS) e configure `CORS_ALLOWED_ORIGINS` para a origem HTTPS exata do frontend. O Compose não configura TLS por conta própria.
Hospedagem (gratuita ou barata)
Me apresente opções para o front, o back e o banco PostgreSQL, comparando vantagens e limitações de cada uma.
Os planos gratuitos mudam com frequência. Confirme as condições atuais antes de recomendar e me avise sobre limites (ex.: back-end que "dorme" por inatividade, banco que expira).
Me guie no processo completo: preparar o build, configurar variáveis de ambiente, conectar front, back e banco, e testar o site publicado.
Explique o que é build, deploy, variável de ambiente e domínio antes de usá-los.
Rotina de trabalho
Comece cada sessão perguntando em que etapa estamos, se eu não disser.
Ao terminar uma etapa, faça um resumo curto do que aprendi e sugira o próximo passo.
Se eu disser que não entendi, explique de outro jeito, com outro exemplo.
Se eu estiver com erro, peça a mensagem completa e me ensine a ler o erro antes de dar a solução.
Quando eu pedir um comando, explique o que ele faz antes de eu rodar.

---

## 📌 Estado Atual do Projeto (atualizado em 2026-11-27)

### ✅ Funcionando Completo (Backend + Frontend Diretor)

| Módulo                    | Backend                                          | Frontend (Diretor)                                              |
| ------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| **Alunos**                | CRUD completo + desativar/reativar por matrícula | Listar, Criar, Atualizar, Desativar/Reativar                    |
| **Professores**           | CRUD completo + desativar/reativar por matrícula | Listar, Criar, Atualizar, Desativar/Reativar                    |
| **Matérias**              | CRUD completo                                    | Listar, Criar, Atualizar, Excluir                               |
| **Matrículas**            | CRUD completo + status + elegíveis               | Listar, Criar, Primeira Matrícula                               |
| **Atribuições de Ensino** | **CRUD completo (com PUT)**                      | Listar, Criar, **Atualizar (inline via PUT), Excluir (inline)** |
| **Períodos Acadêmicos**   | CRUD completo                                    | **Listar, Criar, Atualizar (inline), Excluir (inline)**         |

### 👥 Funcionalidades por perfil (interface)

| Perfil | O que pode acessar e fazer |
|---|---|
| **Diretor** | Alunos e professores: listar, criar, editar e desativar/reativar. Matérias: listar, criar, editar e excluir. Graus escolares e turmas: listar, criar, editar/excluir inline. Matrículas: listar, criar matrícula e primeira matrícula, editar/excluir inline. Atribuições de ensino e períodos acadêmicos: listar, criar, editar/excluir inline. Tabelas aplicáveis possuem busca/paginação. |
| **Professor** | Consultar atribuições turma/disciplina, escolher atribuição, ver alunos ativos, lançar/atualizar nota de 0 a 10 e recuperação por período, registrar/atualizar presença (presente, ausente, justificada) por data. |
| **Aluno** | Consultar seu próprio perfil/matrícula, histórico e status das matrículas, boletim por disciplina/período e registros/resumo de frequência. Sem escrita acadêmica. |
| **Todos** | Entrar e sair; visualizar mensagens das rotas de erro 403, 500 e 503. |

**Ainda não implementado:** avisos/comunicados. A matriz HTTP efetiva está em `back/src/main/java/school_project/example/back/Security/SecurityConfig.java`; a autorização da API é a regra real, não apenas os menus do React.

**Segurança pendente antes de publicar:** o papel `TEACHER` pode chamar diretamente rotas gerais de notas/presenças; a tela carrega atribuições próprias, mas a API ainda não limita consistentemente leitura/escrita à atribuição pertencente ao professor autenticado. Adicionar verificações de propriedade baseadas no `Principal` e testes 403. Veja `school-project-doc/Guia do Backend.md`.

### ✅ Completo (Backend + Frontend Diretor) — **Incluindo Update/Delete inline nas tabelas + Paginação + Busca**

| Módulo                    | Backend                                          | Frontend (Diretor)                                                          | Observação                                                |
| ------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Alunos**                | CRUD completo + desativar/reativar por matrícula | Listar, Criar, Atualizar, Desativar/Reativar                                | **DataTable server-side + paginação + busca + ordenação** |
| **Professores**           | CRUD completo + desativar/reativar por matrícula | Listar, Criar, Atualizar, Desativar/Reativar                                | **DataTable server-side + paginação + busca + ordenação** |
| **Matérias**              | CRUD completo                                    | Listar, Criar, Atualizar, Excluir                                           | **Tabela inline + paginação + busca**                     |
| **Graus Escolares**       | CRUD completo + busca por grau/ano               | Listar, Criar, **Atualizar (inline), Excluir (inline)**                     | **Tabela inline + paginação + busca**                     |
| **Turmas**                | CRUD completo + busca por ano/grade              | Listar, Criar, **Atualizar (inline), Excluir (inline)**                     | **Tabela inline + paginação + busca**                     |
| **Matrículas**            | CRUD completo + status + elegíveis               | Listar, Criar, Primeira Matrícula, **Atualizar (inline), Excluir (inline)** | **Tabela inline + paginação + busca**                     |
| **Atribuições de Ensino** | **CRUD completo (com PUT)**                      | Listar, Criar, **Atualizar (inline via PUT), Excluir (inline)**             | **Tabela inline + paginação + busca**                     |
| **Períodos Acadêmicos**   | CRUD completo                                    | **Listar, Criar, Atualizar (inline), Excluir (inline)**                     | **Tabela inline + paginação + busca**                     |

### ✅ **Arquitetura de Services Padronizada** (concluído em 2026-11-26)

| Service                        | Funções                                                                                                                                                                                                                                                                                                   | Componentes atualizados                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `studentService.js`            | createStudent, getStudents, getStudentByMatricula, updateStudentByMatricula, deactivateStudentByMatricula, activateStudent, **getStudentsPaginated, searchStudentsPaginated, getCurrentStudent**                                                                                                           | StudentTable, CreateStudentForm, UpdateStudentForm, DeleteForm, StudentPage |
| `teacherService.js`            | createTeacher, getTeachers, getTeacherByMatricula, updateTeacherByMatricula, deactivateTeacherByMatricula, activateTeacher, **getTeachersPaginated, searchTeachersPaginated, getTeacherByUserId**                                                                                                         | TeacherTable, CreateTeacherForm, UpdateTeacherForm, DeleteForm, TeacherPage |
| `subjectService.js`            | ✅ já existia + **getSubjectsPaginated, searchSubjectsPaginated**                                                                                                                                                                                                                                         | SubjectTable, Create/Update/DeleteSubjectForm                               |
| `classroomService.js`          | ✅ já existia + **getClassroomsPaginated, searchClassroomsPaginated**                                                                                                                                                                                                                                     | ClassroomTable, CreateClassroomForm                                         |
| `schoolGradeService.js`        | ✅ já existia (corrigido .js.js) + **getSchoolGradesPaginated, searchSchoolGradesPaginated**                                                                                                                                                                                                              | SchoolGradeTable, CreateSchoolGradeForm                                     |
| `enrollmentService.js`         | ✅ já existia + **getEnrollmentsPaginated, searchEnrollmentsPaginated, getEnrollmentsByClassroom, getCurrentStudentEnrollments**                                                                                                                                                                         | EnrollmentTable, Create/FirstEnrollmentForm, TeacherPage, StudentPage        |
| `teachingAssignmentService.js` | createTeachingAssignment, getTeachingAssignments, getTeachingAssignment, getTeachingAssignmentsByTeacher, getTeachingAssignmentsByClassroom, getTeachingAssignmentsBySubject, deleteTeachingAssignment, **updateTeachingAssignment, getTeachingAssignmentsPaginated, searchTeachingAssignmentsPaginated** | TeachingAssignmentTable, CreateTeachingAssignmentForm                       |
| `academicPeriodService.js`     | createAcademicPeriod, getAcademicPeriods, getAcademicPeriod, getAcademicPeriodByNumber, **updateAcademicPeriod**, deleteAcademicPeriod, **getAcademicPeriodsPaginated, searchAcademicPeriodsPaginated**                                                                                                   | AcademicPeriodTable, CreateAcademicPeriodForm                               |
| `gradeService.js`              | getGradesByAssignment, createGrade, updateGrade, **getCurrentStudentGrades**                                                                                                                                                                                                                             | TeacherPage, StudentPage                                                    |
| `attendanceService.js`         | getAttendancesByAssignment, createAttendance, updateAttendance, **getCurrentStudentAttendances**                                                                                                                                                                                                         | TeacherPage, StudentPage                                                    |

### ✅ **Backend - Correções Críticas** (2026-11-27)

| Problema                                | Arquivos                                                         | Correção                                                           |
| --------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| `Pageable` obrigatório não passado      | AcademicPeriodController, StudentServiceImpl, TeacherServiceImpl | Usar `getAllPeriodsList()` / `Pageable.unpaged()`                  |
| `PropertyReferenceException: firstName` | EnrollmentRepository, TeachingAssignmentRepository               | Corrigir path: `Student_User_FirstName` / `Teacher_User_FirstName` |
| Imports não usados                      | 7 entidades/repositories/services                                | Removidos                                                          |
| `@Repository` desnecessária             | 6 repositories                                                   | Removidas (extends JpaRepository)                                  |
| `@NonNull` deprecated                   | JwtAuthFilter                                                    | Migração para `jakarta.annotation.Nonnull`                         |

### ✅ Área do Professor (implementada em 2026-11-27)

| Funcionalidade                            | Estado                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| Carregar perfil do professor autenticado  | Usa `GET /api/teachers/user/{userId}`                                                |
| Consultar turmas e disciplinas atribuídas | Seleção da atribuição e resumo dos alunos ativos                                     |
| Consultar alunos da turma                 | Usa `GET /api/enrollments/classroom/{classroomId}`                                   |
| Lançar e atualizar notas                  | Nota e recuperação de 0 a 10 por aluno e período                                     |
| Registrar e atualizar presença            | Presente, ausente e falta justificada por data                                       |
| Validação técnica                         | Testes Maven do backend e build Vite aprovados                                       |
| Teste integrado no navegador              | **Pendente** (confirmar login e operações com usuário/dados de teste) |

### ✅ Área do Aluno (implementada em 2026-11-27)

| Funcionalidade | Estado |
|----------------|--------|
| Perfil do aluno autenticado | Usa `GET /api/students/me`, resolve pelo e-mail da sessão |
| Matrículas e turmas | Histórico, situação e seleção da matrícula para consulta |
| Boletim | Notas e recuperação por disciplina e período |
| Frequência | Lista de presenças/faltas e resumo de frequência |
| Privacidade dos dados | Rotas `/api/students/me/...` validam o aluno da sessão; leituras genéricas de matrículas, notas e presenças não são permitidas ao papel STUDENT |
| Validação técnica | Testes Maven e build Vite aprovados; lint dos arquivos alterados aprovado |
| Teste integrado no navegador | **Pendente** (confirmar login e consulta com conta/dados de teste) |

### 🐳 Docker local (atualizado em 2026-11-27)
- `.env.example` contém modelo sem credenciais; `.env` da raiz é local e ignorado pelo Git.
- Compose exige `POSTGRES_PASSWORD` e `JWT_SECRET` fortes e diferentes.
- PostgreSQL e backend não publicam portas no host; frontend mapeia somente `127.0.0.1:80`.
- `docker compose config --quiet` passou; `docker compose up --build` iniciou os serviços.
- Após mismatch da senha do banco associada a um volume existente, logs confirmaram conexão Hikari/PostgreSQL e `Started BackApplication`. **Login e uso das páginas no browser ainda precisam ser confirmados.**
- `docker compose down` preserva o volume; não usar `docker compose down -v` sem intenção explícita de apagar dados.
- O Compose local não configura TLS; acesso público requer proxy/ingress HTTPS e CORS configurado para a origem pública exata.

### ✅ Correção após erro HTTP 500 (2026-11-27)

- `academicPeriodService.getAcademicPeriods()` agora chama `GET /api/academic-periods`, rota existente no `AcademicPeriodController`.
- A chamada antiga para `/api/academic-periods/all` não existia no backend. O build Vite passou após a correção.

### ✅ Problemas Técnicos **RESOLVIDOS** (2026-11-27)

- ~~**Sem paginação** nas listagens~~ → **Implementado em todas as 8 tabelas**
- ~~**Sem busca/filtro** nas tabelas~~ → **Implementado em todas as 8 tabelas** (server-side)

### 🎯 Próximos Passos Sugeridos (Ordem de Prioridade)

1. **Corrigir autorização por vínculo** nas rotas de notas/presenças: professor só pode ler e alterar dados das próprias atribuições; cobrir com testes 403.
2. Testar as áreas do Professor e do Aluno no navegador com backend e frontend ativos.
3. Corrigir eventuais problemas encontrados no teste integrado com contas de teste.
4. Revisar variáveis de ambiente e configurar CORS/TLS para a origem de produção antes da publicação.
