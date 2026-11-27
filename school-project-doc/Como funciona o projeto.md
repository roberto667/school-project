# Como funciona o projeto

## 1. Arquitetura em poucas palavras

O **School Project** é um sistema web de gestão escolar. O navegador apresenta a interface React; a API Spring Boot autentica usuários, valida regras e consulta o PostgreSQL.

| Componente | Tecnologia | Responsabilidade |
|---|---|---|
| `front/` | React 19, Vite, React Router | Telas, navegação, estado de sessão e chamadas HTTP |
| `back/` | Java 21, Spring Boot, Spring MVC/Security/Data JPA | API REST, regras de negócio, segurança e persistência |
| Banco | PostgreSQL 17 (Compose) | Armazenamento relacional persistente |
| `school-project-doc/` | Markdown/Obsidian | Guias de produto e aprendizagem |

Durante desenvolvimento local separado, `VITE_API_URL` aponta para `http://localhost:8080/api`. No Compose, o frontend usa `/api` e Nginx encaminha essas chamadas ao container `backend`.

## 2. Perfis e o que cada pessoa faz

| Perfil | Funcionalidades na interface |
|---|---|
| **Diretor** | Gerencia alunos e professores (cadastro, edição, listagem e ativação/desativação); matérias, graus escolares, turmas, matrículas, atribuições professor/turma/disciplina e períodos acadêmicos; pesquisa e paginação estão disponíveis nas tabelas implementadas. |
| **Professor** | Vê suas atribuições, escolhe turma/disciplina, consulta alunos ativos, lança ou atualiza nota e recuperação por período, registra presença (presente, ausente ou justificada) por data. |
| **Aluno** | Vê o próprio perfil/matrícula, histórico e situação das matrículas, boletim por disciplina/período e registros/resumo de frequência. |

Login, saída e proteção de rotas por papel também estão disponíveis. Avisos/comunicados não têm módulo implementado. A matriz HTTP efetiva está em [[Guia do Backend]] e é aplicada pelo backend, não apenas pelas telas.

## 3. Como o login e uma requisição funcionam

1. A tela manda e-mail e senha para `POST /api/auth/login`.
2. Spring Security valida a senha (BCrypt), identifica o perfil e devolve JWT, dados básicos do usuário e papel `DIRECTOR`, `TEACHER` ou `STUDENT`.
3. O contexto React mantém a sessão no `localStorage` (chave `auth`) e direciona para `/director`, `/teacher` ou `/student`.
4. Os serviços frontend fazem `fetch` à API; chamadas privadas incluem `Authorization: Bearer <token>`.
5. O filtro JWT valida o token e `SecurityConfig` confere o papel/permissão para a rota.
6. Controllers validam o formato dos dados; services aplicam regras; repositories usam JPA para acessar o PostgreSQL.
7. DTOs mapeados voltam como JSON; a interface apresenta carregamento, resultado ou erro.

`PrivateRoute` melhora a navegação, mas não é uma fronteira de segurança: a autorização decisiva fica na API. As rotas `/api/students/me/...` resolvem o aluno pela sessão e conferem que a matrícula consultada pertence a ele.

## 4. Domínio escolar

- **Identidade:** User e perfis Student, Teacher, Director.
- **Estrutura escolar:** SchoolGrade, Classroom e Subject.
- **Relações:** Enrollment e TeachingAssignment.
- **Resultados:** AcademicPeriod, Grade e Attendance.

Uma turma pertence a um grau escolar e tem ano letivo. Uma matrícula liga aluno e turma; uma atribuição liga professor, turma e disciplina. Nota e presença ligam a matrícula à atribuição; a nota também referencia um período. `AcademicPeriod` guarda nome e número, sem vínculo próprio com ano letivo. Veja [[Comandos Java Spring]], [[Diagrama do Banco]] e [[Exemplos de Dados]].

## 5. Como o repositório está organizado

```text
back/
  src/main/java/.../Controller/   rotas HTTP e status
  src/main/java/.../DTO/          formatos JSON e validações
  src/main/java/.../Entity/       entidades JPA e enums
  src/main/java/.../Mapper/       conversão Entity ↔ DTO
  src/main/java/.../Repository/   consultas/persistência
  src/main/java/.../Service/      interfaces e regras de negócio
  src/main/java/.../Security/     JWT, papéis, CORS e filtros
  src/main/java/.../Exception/    erros de domínio e resposta HTTP
  src/main/resources/             propriedades da API
  src/test/                       testes
front/
  src/Services/                   cliente HTTP por recurso
  src/context/                    sessão autenticada
  src/components/                 componentes e formulários
  src/pages/                      Login, Diretor, Professor, Aluno
  public/                          arquivos estáticos
  Dockerfile, nginx.conf           build e servidor/proxy
docker-compose.yml                banco + API + frontend para desenvolvimento local
.env.example                      modelo sem segredos; copiar para .env local
school-project-doc/               estes guias
```

## 6. Caminho para criar um projeto futuro

Use este projeto como referência, mas comece com requisitos e um vertical slice pequeno (um fluxo completo, por exemplo, cadastro e listagem de uma disciplina).

1. **Defina o problema e os perfis.** Escreva o que cada usuário pode ver e alterar; marque o que não será feito.
2. **Desenhe os dados.** Identifique entidades, campos, chaves e relações; desenhe o ERD antes de escrever tabelas. Separe dados de domínio de dados de login.
3. **Crie o backend.** Inicialize Spring Boot com Web, Validation, Security, JPA, driver do banco e testes. Faça Entity → DTO de entrada/saída → Repository → Service → Controller.
4. **Implemente autenticação e autorização.** Proteja cada método HTTP, valide propriedade dos registros e teste acesso permitido e negado. Nunca dependa somente do frontend.
5. **Implemente e teste um endpoint.** Primeiro validação/regra no service; depois controller HTTP. Use teste de unidade ou integração para sucesso, entrada inválida e falta de permissão.
6. **Crie o frontend.** Inicialize React/Vite; organize páginas, componentes, contexto de sessão e serviços HTTP. Construa uma tela com estados de carregamento, vazio, sucesso e erro.
7. **Integre.** Configure origem da API e CORS. Teste login e o percurso completo no navegador com perfis diferentes.
8. **Prepare a execução.** Separe configuração local de produção; use variáveis de ambiente e `.gitignore`; faça Dockerfiles e Compose; mantenha banco persistente e backups.
9. **Valide antes de publicar.** Rode testes, lint e builds, escaneie dependências, revise autorização/secrets/CORS, teste HTTPS e faça smoke tests em ambiente publicado.
10. **Atualize a documentação.** Registre arquitetura, comandos, configuração sem valores secretos, endpoints, matriz de acesso e comportamento esperado.

As etapas específicas de frontend, backend, banco e Docker estão em [[Guia do Frontend]], [[Guia do Backend]], [[Diagrama do Banco]] e [[Comandos Java Spring]].

## 7. Executar e validar neste projeto

No Windows, dentro do projeto: backend `Set-Location back; .\mvnw.cmd test`; frontend `Set-Location front; npm run lint; npm run build`. Para o modo completo em Docker, siga [[Bem-vindo]]: crie `.env` a partir do template e rode `docker compose up --build`. Não rode `docker compose down -v` se precisar preservar o banco.

O teste existente do backend valida inicialização do contexto; ele não substitui testes HTTP de autorização. A integração das áreas de aluno/professor deve ser confirmada no navegador com contas de teste.
