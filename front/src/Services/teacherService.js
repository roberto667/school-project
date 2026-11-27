// Centraliza operações de professores, busca paginada e consulta do perfil por usuário.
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

// CRIAR PROFESSOR
export async function createTeacher(data) {
  const response = await authFetch("/teachers", {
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

// LISTAR PROFESSORES (COM PAGINAÇÃO)
export async function getTeachersPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/teachers?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR PROFESSORES COM PAGINAÇÃO
export async function searchTeachersPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/teachers/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODOS OS PROFESSORES (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getTeachers() {
  const response = await authFetch("/teachers/all");
  return handleResponse(response);
}

// BUSCAR POR ID
export async function getTeacher(id) {
  const response = await authFetch(`/teachers/${id}`);
  return handleResponse(response);
}

// BUSCAR POR MATRÍCULA
export async function getTeacherByMatricula(matricula) {
  const response = await authFetch(`/teachers/matricula/${encodeURIComponent(matricula)}`);
  return handleResponse(response);
}

// ATUALIZAR POR ID
export async function updateTeacher(id, data) {
  const response = await authFetch(`/teachers/${id}`, {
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
  });

  return handleResponse(response);
}
// ATUALIZAR POR MATRÍCULA
export async function updateTeacherByMatricula(matricula, data) {
  const response = await authFetch(
    `/teachers/matricula/${encodeURIComponent(matricula)}`,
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
export async function deactivateTeacher(id) {
  const response = await authFetch(`/teachers/${id}/deactivate`, {
    method: "PATCH",
  });

  return handleResponse(response);
}

// DESATIVAR POR MATRÍCULA
export async function deactivateTeacherByMatricula(matricula) {
  const response = await authFetch(
    `/teachers/matricula/${encodeURIComponent(matricula)}/deactivate`,
    { method: "PATCH" },
  );

  return handleResponse(response);
}

// REATIVAR POR MATRÍCULA
export async function activateTeacher(matricula) {
  const response = await authFetch(
    `/teachers/matricula/${encodeURIComponent(matricula)}/activate`,
    { method: "PATCH" },
  );

  return handleResponse(response);
}

export async function getTeacherByUserId(userId) {
  const response = await authFetch(`/teachers/user/${userId}`);
  return handleResponse(response);
}
