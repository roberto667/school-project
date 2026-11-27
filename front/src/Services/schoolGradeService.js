// Encapsula operações de consulta e manutenção dos graus escolares.
import { authFetch } from "./api";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message ||
        error?.detail ||
        `Erro na operação (${response.status}).`,
    );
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

export async function createSchoolGrade(grau, ano) {
  const response = await authFetch("/school-grades", {
    method: "POST",
    body: JSON.stringify({
      grau,
      ano,
    }),
  });

  return handleResponse(response);
}

// LISTAR GRAUS ESCOLARES (COM PAGINAÇÃO)
export async function getSchoolGradesPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/school-grades?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR GRAUS ESCOLARES COM PAGINAÇÃO
export async function searchSchoolGradesPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/school-grades/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODOS OS GRAUS ESCOLARES (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getSchoolGrades() {
  const response = await authFetch("/school-grades/all");
  return handleResponse(response);
}

export async function getSchoolGrade(id) {
  const response = await authFetch(`/school-grades/${id}`);
  return handleResponse(response);
}

export async function updateSchoolGrade(id, grau, ano) {
  const response = await authFetch(`/school-grades/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      grau,
      ano,
    }),
  });

  return handleResponse(response);
}

export async function deleteSchoolGrade(id) {
  const response = await authFetch(`/school-grades/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}
