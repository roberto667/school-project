# Guia do Backend

Este guia explica a API Spring Boot, como executá-la e como desenvolver um recurso novo. Para entender o caminho de cada chamada em mais detalhe, leia [[Como funciona o processo do Java Spring]].

## 1. Tecnologias e responsabilidades

- Java 21 e Spring Boot 4.
- Spring MVC recebe HTTP; Spring Security autentica e autoriza.
- Spring Data JPA consulta entidades PostgreSQL.
- Bean Validation verifica DTOs.
- JWT mantém a autenticação stateless; senhas de conta são codificadas com BCrypt.
- H2 em memória é usado no perfil de testes.

## 2. Iniciar em modo local no Windows

Requisitos: JDK 21 e um PostgreSQL acessível. No PowerShell:

```powershell
Set-Location .\back
.\mvnw.cmd test
```

O wrapper Maven (`mvnw.cmd`) baixa/usa a versão declarada pelo projeto e `test` compila e executa testes. Para iniciar a API, configure `back/.env` local (o aplicativo importa `.env` do diretório de execução) ou defina as variáveis no processo, e então execute:

```powershell
.\mvnw.cmd spring-boot:run
```

O servidor Spring escuta na porta 8080. O frontend local deve usar `http://localhost:8080/api` e o CORS deve permitir `http://localhost:5173`.

Variáveis necessárias:

| Variável | Uso |
|---|---|
| `DB_URL` | URL JDBC, por exemplo `jdbc:postgresql://localhost:5432/school` |
| `DB_USERNAME` | Usuário PostgreSQL |
| `DB_PASSWORD` | Senha PostgreSQL; sem fallback inseguro |
| `JWT_SECRET` | Segredo forte e privado para assinar tokens |
| `JWT_EXPIRATION` | Validade do token em milissegundos; padrão `86400000` |
| `CORS_ALLOWED_ORIGINS` | Origens exatas separadas por vírgula; padrão local `http://localhost:5173` |

Nunca cole valores reais nesta documentação, em commits, em issues ou no frontend. Arquivos locais `.env` devem estar ignorados pelo Git. Consulte [[Bem-vindo]] para configurar o modo Docker.

## 3. Testes, build e configuração de banco

```powershell
.\mvnw.cmd test
.\mvnw.cmd clean package
```

O teste existente valida inicialização do contexto e usa H2; não prova sozinho o contrato HTTP, a segurança por papel ou compatibilidade completa com PostgreSQL. Adicione testes focados para regras novas e execute também um fluxo integrado quando a mudança afetar banco/API.

`spring.jpa.hibernate.ddl-auto=update` permite que Hibernate atualize o schema local automaticamente. Em produção, mudanças de schema devem ser explícitas, revisadas e migradas com processo controlado; não confie em `update` como ferramenta de migração.

## 4. Camadas e fluxo de dados

```text
HTTP → Security/JWT → Controller → DTO/@Valid → Service
                                              ↓
Cliente ← HTTP/JSON ← Response DTO ← Mapper ← Entity ← Repository → PostgreSQL
```

| Camada | Responsabilidade |
|---|---|
| `Controller/` | Contratos HTTP, parâmetros e status |
| `DTO/` | Formatos JSON de entrada/saída e validação declarativa |
| `Service/`, `Service/impl/` | Regras de negócio, autorização de domínio e transações |
| `Repository/` | Consultas e persistência JPA |
| `Entity/` | Modelo relacional |
| `Mapper/` | Conversão Entity ↔ DTO |
| `Security/` | JWT, papéis, filtros e CORS |
| `Exception/` | Exceções de domínio e respostas HTTP consistentes |

Use DTOs em vez de expor entidades diretamente; isso controla os campos aceitos/devolvidos e evita expor a senha.

## 5. Como criar um novo recurso

Exemplo de futura entidade `Notice` (aviso), que ainda não está implementada:

1. **Requisito e acesso:** escreva quem cria, lê, edita e remove avisos; defina o que um aluno pode ver.
2. **Modelo:** crie a entidade JPA e decida campos, chaves, relações, unicidade e regras de exclusão; atualize [[Diagrama do Banco]].
3. **DTOs:** crie request/response e valide campos com Jakarta Validation, por exemplo `@NotBlank`, `@Size` e limites de data.
4. **Repository:** adicione consultas necessárias em vez de carregar tudo sem necessidade.
5. **Service:** implemente regras e transação; confirme que os IDs de relações realmente pertencem ao usuário/turma permitida.
6. **Mapper:** mapeie explicitamente entradas/saídas; nunca copie senha ou campos internos para response.
7. **Controller:** mapeie métodos HTTP, valide request com `@Valid` e retorne códigos apropriados (`201`, `200`, `204`, `404`, `409`, `400`).
8. **Security:** acrescente matchers específicos antes do `.anyRequest().authenticated()`. Teste 401, 403, acesso permitido e tentativa de acessar objeto de outra pessoa.
9. **Testes:** cubra regra de negócio, validação, resultado e falha de autorização.
10. **Frontend e docs:** implemente service/página, valide lint/build e atualize as páginas de usuário e esta documentação.

Evite aceitar `userId` fornecido pelo navegador para decidir o dono do registro. Use a identidade do `Principal`/JWT e compare a posse no backend.

## 6. Autenticação, autorização e funcionalidades por perfil

`POST /api/auth/login` é público. Senha é validada pelo `PasswordEncoder` BCrypt; uma resposta bem-sucedida contém `token`, `user` e `role`. Requests autenticados usam `Authorization: Bearer <token>`.

### Ações que aparecem nas páginas

| Perfil | O que pode fazer na aplicação |
|---|---|
| **Diretor** | Criar, listar, editar e desativar/reativar contas de alunos e professores; manter matérias, graus escolares, turmas, matrículas, atribuições professor/turma/disciplina e períodos acadêmicos. As tabelas implementadas oferecem busca/paginação e ações inline conforme o recurso. |
| **Professor** | Consultar atribuições e alunos ativos das turmas, criar/atualizar nota e recuperação por período, registrar/atualizar presença por aluno e data. |
| **Aluno** | Consultar o próprio perfil, matrículas/histórico, notas/recuperação e presença/frequência. Não pode editar dados acadêmicos. |

### Matriz de autorização no backend

Esta tabela descreve `SecurityConfig`; a proteção de interface React não altera estas regras.

| Rotas | GET | Escrita |
|---|---|---|
| `/api/auth/**` | Login público conforme controller | Login público |
| `/api/users/**`, `/api/directors/**` | Diretor | Diretor |
| `/api/students/me`, `/api/students/me/**` | Aluno; matrícula/nota/presença são verificadas contra a identidade da sessão | Não há escrita de aluno nestas rotas |
| `/api/students/**` fora de `/me/**` | Professor e diretor | Diretor |
| `/api/teachers/**` | Aluno, professor e diretor | Diretor |
| `/api/subjects/**`, `/api/school-grades/**`, `/api/classrooms/**` | Aluno, professor e diretor | Diretor |
| `/api/enrollments/**` | Professor e diretor; aluno usa `/api/students/me/enrollments` | Diretor |
| `/api/teaching-assignments/**`, `/api/academic-periods/**` | Aluno, professor e diretor | Diretor |
| `/api/grades/**`, `/api/attendances/**` | Professor e diretor; aluno usa subrotas `/api/students/me/enrollments/{id}/...` | Professor |
| Demais rotas | Usuário autenticado, exceto regra mais específica | Usuário autenticado, exceto regra mais específica |

### Limitação de autorização por vínculo — corrigir antes de produção

As regras atuais restringem notas e presenças pelo papel, mas não aplicam autorização por atribuição para cada professor. A tela do professor só carrega as atribuições dele, porém um usuário com papel `TEACHER` pode chamar diretamente rotas gerais de `/api/grades/**` e `/api/attendances/**`; os services validam coerência de turma e duplicidade, mas não verificam de forma consistente se `teachingAssignment.teacher` pertence ao `Principal` autenticado. Os GET gerais também não limitam os resultados às atribuições do professor. Portanto, a interface filtra o que aparece, mas a API ainda precisa de verificações de propriedade e testes 403 antes de publicação.

Há também GETs por papel sem filtro por vínculo em outros cadastros (por exemplo, consulta de professores/turmas). Confirme quais campos são apropriados para aluno/professor e restrinja as respostas se necessário.

## 7. Endpoints usados pelas interfaces

Todos os recursos têm prefixo `/api`.

| Recurso | Operações relevantes |
|---|---|
| Autenticação | `POST /auth/login` |
| Aluno atual | `GET /students/me`, `GET /students/me/enrollments`, `GET /students/me/enrollments/{enrollmentId}/grades`, `GET /students/me/enrollments/{enrollmentId}/attendances` |
| Matrículas | `/enrollments`: criar, listar/pesquisar, consultar por aluno/turma, elegíveis, atualizar/status e excluir (conforme papel) |
| Atribuições | `/teaching-assignments`: criar, listar/pesquisar, consultar por professor/turma/disciplina, atualizar e excluir |
| Períodos | `/academic-periods`: criar, listar, consultar por id/número, atualizar e excluir |
| Notas | `/grades`: criar, consultar por matrícula/atribuição, atualizar e excluir |
| Presença | `/attendances`: criar, consultar por matrícula/atribuição, contar por status, atualizar e excluir |
| Cadastros | `/students`, `/teachers`, `/subjects`, `/school-grades`, `/classrooms`, `/users`, `/directors` |

Controllers e DTOs são a fonte exata de parâmetros, filtros e status. Páginas de professor/aluno usam apenas rotas que correspondem às telas; não presuma que cada endpoint administrativo é exposto na UI.

## 8. Erros, CORS e operação em Docker

- `GlobalExceptionHandler` converte erros de domínio para respostas HTTP; acesso negado deve ser 403, validação inválida 400, recurso inexistente 404 e conflito 409.
- CORS usa `CORS_ALLOWED_ORIGINS`. Liste somente origens necessárias e exatas. Não use `*` com credenciais.
- Compose recebe `POSTGRES_PASSWORD` e `JWT_SECRET` do `.env` na raiz. PostgreSQL/backend ficam internos; frontend publica `127.0.0.1:80`.
- Para executar: `docker compose config --quiet`, depois `docker compose up --build`; abra `http://localhost`.
- Os dados persistem no volume `postgres_data`. `docker compose down` preserva o volume; `docker compose down -v` o apaga.
- Em banco que já possui volume, mudar `POSTGRES_PASSWORD` em `.env` não muda a senha interna de PostgreSQL. Use alteração de role controlada; nunca apague o volume como atalho.
- O Compose não configura TLS. Para publicação, use proxy/ingress HTTPS e atualize CORS para a origem pública exata.

Veja [[Guia do Frontend]], [[Como funciona o projeto]] e [[Diagrama do Banco]] para o fluxo completo.
