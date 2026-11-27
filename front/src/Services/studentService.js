// Centraliza operações de alunos, busca paginada e dados do aluno autenticado.
import { authFetch } from "./api";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(error?.message || `Erro na operação (${response.status}).`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// Helper para construir query string de paginação
function buildPageParams(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);
  return params.toString();
}

// CRIAR ALUNO
export async function createStudent(data) {
  const response = await authFetch("/students", {
    method: "POST",
    body: JSON.stringify({
      matricula: data.matricula,
      user: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      },
    }),
  });

  return handleResponse(response);
}

// LISTAR ALUNOS (COM PAGINAÇÃO)
export async function getStudentsPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/students?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR ALUNOS COM PAGINAÇÃO
export async function searchStudentsPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/students/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODOS OS ALUNOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getStudents() {
  const response = await authFetch("/students/all");
  return handleResponse(response);
}

// BUSCAR POR ID
export async function getStudent(id) {
  const response = await authFetch(`/students/${id}`);
  return handleResponse(response);
}

export async function getCurrentStudent() {
  const response = await authFetch("/students/me");
  return handleResponse(response);
}

// BUSCAR POR MATRÍCULA
export async function getStudentByMatricula(matricula) {
  const response = await authFetch(`/students/matricula/${encodeURIComponent(matricula)}`);
  return handleResponse(response);
}

// ATUALIZAR POR ID
export async function updateStudent(id, data) {
  const response = await authFetch(`/students/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      matricula: data.matricula,
      user: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        // Senha vazia = mantém a atual (backend trata null)
        password: data.password?.trim() ? data.password : null,
      },
    }),
  });

  return handleResponse(response);
}

// ATUALIZAR POR MATRÍCULA
export async function updateStudentByMatricula(matricula, data) {
  const response = await authFetch(
    `/students/matricula/${encodeURIComponent(matricula)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        matricula: data.matricula,
        user: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password?.trim() ? data.password : null,
        },
      }),
    },
  );

  return handleResponse(response);
}

// DESATIVAR POR ID
export async function deactivateStudent(id) {
  const response = await authFetch(`/students/${id}/deactivate`, {
    method: "PATCH",
  });

  return handleResponse(response);
}

// DESATIVAR POR MATRÍCULA
export async function deactivateStudentByMatricula(matricula) {
  const response = await authFetch(
    `/students/matricula/${encodeURIComponent(matricula)}/deactivate`,
    { method: "PATCH" },
  );

  return handleResponse(response);
}

// REATIVAR POR MATRÍCULA
export async function activateStudent(matricula) {
  const response = await authFetch(
    `/students/matricula/${encodeURIComponent(matricula)}/activate`,
    { method: "PATCH" },
  );

  return handleResponse(response);
}
