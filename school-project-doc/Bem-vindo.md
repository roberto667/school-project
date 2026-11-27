# Bem-vindo ao School Project

Este vault explica o sistema escolar e ensina, passo a passo, como construir projetos web semelhantes. Os guias estão em português e usam wikilinks do Obsidian.

## Roteiro de aprendizagem

1. Leia [[Como funciona o projeto]] para entender os perfis, os módulos e a comunicação entre navegador, API e banco.
2. Leia [[Diagrama do Banco]] e [[Comandos Java Spring]] para conhecer entidades, relações e comandos de desenvolvimento.
3. Siga [[Guia do Backend]] para iniciar a API, compreender as camadas Spring e implementar um recurso.
4. Siga [[Guia do Frontend]] para iniciar o React, integrar a API e construir uma tela.
5. Leia [[Como funciona o processo do Java Spring]] para acompanhar uma requisição desde o HTTP até o banco e de volta.
6. Use [[Exemplos de Dados]] e as notas de cada entidade para compreender os dados fictícios e suas relações.

## O produto atual

O site possui três perfis:

- **Diretor:** administra pessoas e cadastros escolares.
- **Professor:** vê as turmas e alunos atribuídos, lança notas/recuperação e registra presença.
- **Aluno:** consulta seu perfil, matrículas, boletim e frequência.

Veja a matriz de funcionalidades em [[Como funciona o projeto]]. Avisos/comunicados não estão implementados no código atual.

## Executar o projeto no Windows

Na raiz do repositório, o modo Docker usa `docker-compose.yml` e `.env`:

1. Copie `.env.example` para `.env`.
2. Preencha `POSTGRES_PASSWORD` e `JWT_SECRET` com valores fortes, diferentes e locais.
3. Execute `docker compose config --quiet` para validar as variáveis sem imprimir segredos.
4. Execute `docker compose up --build` para construir e iniciar o banco, o backend e o frontend.
5. Abra `http://localhost`.

O container mantém os dados em um volume do Docker. `docker compose down` para os serviços sem apagar o volume; **não use `docker compose down -v` se quiser conservar o banco**. O Compose de desenvolvimento publica o frontend apenas em `127.0.0.1`; para acesso público é necessário configurar HTTPS em um proxy/ingress.

Para executar frontend e backend separadamente, siga as instruções dos guias específicos. Os comandos desta documentação usam PowerShell.

## Banco de dados e exemplos

- [[Diagrama do Banco]] — desenho das relações declaradas pelas entidades Java.
- [[Exemplos de Dados]] — índice de registros fictícios e notas por entidade.
- Os exemplos ensinam o modelo; não são credenciais nem scripts de carga para produção.

## Fonte de verdade e atualização

A documentação reflete o código disponível no repositório. Para confirmar uma regra, consulte os controllers, DTOs, services, repositories, entidades e `SecurityConfig` em `back/src/main/java/`; para confirmar o que aparece na interface, consulte `front/src/pages` e `front/src/components`.

Ao implementar um recurso novo, atualize também os guias relacionados. Nunca copie senhas, tokens ou valores reais de `.env` para documentação, código ou Git.
