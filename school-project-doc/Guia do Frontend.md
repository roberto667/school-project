# Guia do Frontend

## 1. O que o frontend faz

O diretório `front/` contém a aplicação React que roda no navegador. React compõe a interface em componentes; Vite inicia o servidor de desenvolvimento e cria o build estático para publicação. O frontend não conecta diretamente ao PostgreSQL: chama endpoints HTTP do backend.

Tecnologias principais: React 19, JavaScript/JSX, Vite, React Router, Tailwind CSS, Framer Motion e Lucide React. Consulte `front/package.json` para scripts e dependências.

## 2. Iniciar no Windows

Abra PowerShell na raiz do repositório e rode:

```powershell
Set-Location .\front
npm ci
npm run dev
```

`npm ci` instala as versões registradas no lockfile (normalmente use-o ao clonar/instalar do zero); `npm run dev` inicia o servidor Vite. Abra o endereço local mostrado no terminal, em geral `http://localhost:5173`.

Para conversar com o backend iniciado separadamente em `localhost:8080`, o arquivo `front/.env` deve definir:

```dotenv
VITE_API_URL=http://localhost:8080/api
```

`VITE_` indica uma variável embutida no bundle e visível ao navegador. **Nunca coloque senha, segredo JWT ou credencial de banco em `VITE_*`.** Reinicie Vite ao mudar esse arquivo. No Docker, o build usa `VITE_API_URL=/api`, e Nginx faz o proxy interno.

## 3. Verificações e build

Ainda na pasta `front/`:

```powershell
npm run lint
npm run build
npm run preview
```

- `lint` verifica padrões e erros estáticos do ESLint.
- `build` gera os arquivos estáticos em `dist/`.
- `preview` serve localmente esse build para conferência.

Não há script de teste automatizado de frontend configurado atualmente. Build/lint aprovados não equivalem a um teste visual ou fluxo de navegador.

## 4. Estrutura e responsabilidades

| Caminho | Para que serve |
|---|---|
| `src/App.jsx` | Define rotas e envolve aplicação com AuthProvider |
| `src/pages/` | Telas principais de login, diretor, professor e aluno |
| `src/components/` | Componentes reutilizáveis, tabelas e formulários |
| `src/Services/api.js` | Login, chamadas autenticadas, JWT e erros HTTP |
| `src/Services/*Service.js` | Funções de API organizadas por recurso |
| `src/context/` | Contexto e hook de autenticação |
| `src/assets/`, `public/` | Imagens e recursos estáticos |
| `Dockerfile`, `nginx.conf` | Build React e servidor estático/proxy da API |

O nome `Service` no frontend designa um módulo que agrupa chamadas HTTP para a API; é diferente do `Service` Spring, que contém regras de negócio.

## 5. Rotas, telas e ações

| Caminho | Quem usa | Ações da interface |
|---|---|---|
| `/login` | Todos antes de autenticar | Enviar credenciais |
| `/director` | `DIRECTOR` | Alunos/professores: listar, criar, editar, ativar/desativar; matérias: CRUD; graus e turmas: listar, criar, editar/excluir nas tabelas; matrículas: listar, criar primeira matrícula e editar/excluir inline; atribuições e períodos: listar, criar, editar/excluir inline. Tabelas aplicáveis incluem busca/paginação. |
| `/teacher` | `TEACHER` | Selecionar atribuição turma/disciplina, ver alunos ativos, lançar/editar nota e recuperação por período, registrar/editar presença por data |
| `/student` | `STUDENT` | Resumo pessoal, histórico/situação das matrículas, boletim por disciplina/período e registros/resumo de frequência |
| `/403`, `/500`, `/503` | Respostas a falhas | Exibir erro |
| Qualquer outra rota | Todos | Página 404 |

O sistema não tem tela de avisos/comunicados implementada no código atual.

`PrivateRoute` ajuda a impedir navegação pela interface sem sessão/papel. Uma pessoa pode alterar JavaScript no navegador; por isso a API precisa validar papel e propriedade dos dados a cada requisição.

## 6. Autenticação e ciclo de dados

1. A função `login` faz `POST /api/auth/login` sem token.
2. AuthContext guarda resposta (token, usuário e papel) no `localStorage` sob `auth`.
3. `authFetch` envia `Authorization: Bearer <token>` e `Content-Type: application/json`.
4. `api.js` redireciona 401 para login e apresenta páginas para 403, 500 e 503; serviços por recurso extraem mensagens HTTP.
5. A resposta JSON é armazenada em estado React para renderizar as telas.

O token no `localStorage` fica acessível ao JavaScript da página; proteja a aplicação contra XSS e nunca imprima token no console. Em todos os requests, trate carregamento, vazio, falha e sucesso; não suponha que uma resposta 204 contenha JSON.

## 7. Criar uma tela nova: passo a passo

Exemplo de fluxo para uma futura tela de comunicados:

1. Escreva caso de uso, perfil autorizado, dados e cenários de erro.
2. Confirme ou implemente o contrato de API no [[Guia do Backend]]: rota, método, DTO e permissão.
3. Crie ou estenda `src/Services/avisoService.js` usando `authFetch` em vez de duplicar `fetch`/token.
4. Crie componente de página em `src/pages/` e componentes menores em `src/components/`.
5. Adicione a rota em `App.jsx` e configure o perfil adequado com `PrivateRoute`; isso complementa, mas não substitui, autorização do backend.
6. Implemente estados carregando, sem registros, erro e sucesso.
7. Teste manualmente o perfil permitido e uma conta sem permissão; confirme as respostas 401/403.
8. Rode `npm run lint` e `npm run build`; atualize este guia e o [[Como funciona o projeto]].

## 8. Problemas comuns

- **API não responde/502:** verifique `docker compose ps` e `docker compose logs --tail 80 backend db`; 502 do Nginx significa que não conseguiu obter resposta do Spring.
- **CORS:** origem do navegador precisa estar na configuração `CORS_ALLOWED_ORIGINS` do backend, incluindo protocolo e porta.
- **URL errada:** confirme `VITE_API_URL`; dentro do Docker use `/api`, fora use `http://localhost:8080/api`.
- **Variável alterada sem efeito:** reinicie Vite ou reconstrua a imagem, pois `VITE_*` é incorporada ao build.
