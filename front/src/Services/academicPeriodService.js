// Encapsula chamadas autenticadas à API para consultar e manter períodos acadêmicos.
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

// CRIAR PERÍODO ACADÊMICO
export async function createAcademicPeriod(name, number) {
  const response = await authFetch("/academic-periods", {
    method: "POST",
    body: JSON.stringify({
      name: name.trim(),
      number: Number(number),
    }),
  });

  return handleResponse(response);
}

// LISTAR PERÍODOS (COM PAGINAÇÃO)
export async function getAcademicPeriodsPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/academic-periods?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR PERÍODOS COM PAGINAÇÃO
export async function searchAcademicPeriodsPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/academic-periods/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODOS OS PERÍODOS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getAcademicPeriods() {
  const response = await authFetch("/academic-periods");
  return handleResponse(response);
}

// BUSCAR POR ID
export async function getAcademicPeriod(id) {
  const response = await authFetch(`/academic-periods/${id}`);
  return handleResponse(response);
}

// BUSCAR POR NÚMERO
export async function getAcademicPeriodByNumber(number) {
  const response = await authFetch(`/academic-periods/number/${number}`);
  return handleResponse(response);
}

// ATUALIZAR PERÍODO
export async function updateAcademicPeriod(id, name, number) {
  const response = await authFetch(`/academic-periods/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: name.trim(),
      number: Number(number),
    }),
  });

  return handleResponse(response);
}

// EXCLUIR PERÍODO
export async function deleteAcademicPeriod(id) {
  const response = await authFetch(`/academic-periods/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}