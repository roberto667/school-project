# Como funciona o processo do Java Spring

Este guia acompanha uma requisição de ponta a ponta e apresenta uma sequência de desenvolvimento para um recurso novo. Para comandos e regras específicas do sistema escolar, veja [[Guia do Backend]] e [[Comandos Java Spring]].

## 1. Inicialização da aplicação

1. A classe `BackApplication` é o ponto inicial (método `main`).
2. Spring Boot lê `application.properties` e variáveis de ambiente.
3. Cria o pool de conexões PostgreSQL, configura JPA, registra repositories/services/controllers e carrega o filtro de segurança.
4. Tomcat embutido começa a escutar HTTP (8080 no desenvolvimento).

Em testes, o perfil `test` troca PostgreSQL por H2 em memória. Em Docker, Compose fornece as variáveis por ambiente; não é necessário guardar credenciais dentro do JAR.

## 2. Uma chamada percorre as camadas

```text
Navegador → JWT/Security → Controller → DTO + @Valid → Service
                                                        ↓
Navegador ← JSON + HTTP ← Controller ← DTO ← Mapper ← Entity ← Repository → DB
```

1. **Cliente:** envia método HTTP, rota, headers e, às vezes, JSON.
2. **Security:** libera login/OPTIONS ou valida bearer JWT e papel.
3. **Controller:** extrai path/query/body e define status HTTP.
4. **DTO/Validation:** converte o body e verifica regras declarativas como obrigatório e intervalo.
5. **Service:** aplica regra de negócio e valida relações entre entidades.
6. **Repository:** produz consulta SQL por Spring Data JPA.
7. **Entity/DB:** representam o modelo persistido.
8. **Mapper/Response DTO:** devolvem só campos permitidos em JSON.
9. **Exception handler:** transforma falhas conhecidas em 400, 403, 404 ou 409 conforme a situação.

## 3. Construir um recurso em etapas

Use um vertical slice pequeno: entregue uma operação completa antes de construir todas as telas.

1. **Especifique:** escreva quem usa o recurso, quais dados são aceitos e os cenários válidos/inválidos.
2. **Modele:** faça Entity e relações JPA; confira tabela e constraints no diagrama.
3. **Defina API:** escolha rota/método/status; crie request/response DTO.
4. **Valide:** aplique Jakarta Validation no DTO e validações de domínio no Service.
5. **Persista:** crie métodos necessários no Repository.
6. **Converta:** implemente Mapper para request→Entity e Entity→Response DTO.
7. **Implemente Service:** método transacional, verificações de ownership, duplicidade e registros relacionados.
8. **Exponha Controller:** mantenha controller pequeno; valide com `@Valid`, delegue lógica ao service.
9. **Proteja:** atualize `SecurityConfig`; teste usuário não autenticado, papel errado e ID de outro usuário.
10. **Teste e integre:** use testes backend, depois conecte serviço e tela React; valide no browser.
11. **Documente:** atualize endpoint, matriz de papel e relações em [[Guia do Backend]], [[Guia do Frontend]] e [[Diagrama do Banco]].

## 4. Exemplo conceitual: criar uma nota

O fluxo do projeto para `POST /api/grades` é:

- Controller recebe `GradeRequestDTO` com matrícula, atribuição, período e valores.
- `@Valid` verifica nota entre 0 e 10.
- `GradeService` carrega Enrollment, TeachingAssignment e AcademicPeriod.
- Service confirma que a turma da matrícula corresponde à turma da atribuição e evita duplicidade do mesmo aluno/disciplina/período.
- Mapper constrói a entidade Grade; Repository salva.
- Resposta contém `GradeResponseDTO`, nunca a senha ou a entidade User inteira.

Uma validação no browser melhora a experiência, mas o backend deve repetir toda validação que protege integridade ou acesso.

## 5. Onde trabalhar

| Mudança | Diretório |
|---|---|
| Rota/método/status | `Controller/` |
| JSON/validação de formato | `DTO/` |
| Regras | `Service/` e `Service/impl/` |
| Queries | `Repository/` |
| Modelo relacional | `Entity/` |
| Conversão de dados | `Mapper/` |
| Papéis, JWT, CORS | `Security/` |
| Erros HTTP | `Exception/` |

Ao mudar contrato ou regra, atualize testes e documentos; o frontend não deve depender de detalhes internos de uma Entity.
