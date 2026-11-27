// Encapsula operações de consulta, busca paginada e manutenção de matérias.
import { authFetch } from "./api";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    console.error("Erro na API de matérias:", {
      status: response.status,
      error,
    });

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

// CADASTRAR MATÉRIA
export async function createSubject(nome) {
  const response = await authFetch("/subjects", {
    method: "POST",
    body: JSON.stringify({
      nome: nome.trim(),
    }),
  });

  return handleResponse(response);
}

// LISTAR MATÉRIAS (COM PAGINAÇÃO)
export async function getSubjectsPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/subjects?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR MATÉRIAS COM PAGINAÇÃO
export async function searchSubjectsPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/subjects/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODAS AS MATÉRIAS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getSubjects() {
  const response = await authFetch("/subjects/all");
  return handleResponse(response);
}

// BUSCAR POR ID
export async function getSubject(id) {
  const response = await authFetch(`/subjects/${id}`);
  return handleResponse(response);
}

// BUSCAR POR NOME
export async function getSubjectByName(nome) {
  const response = await authFetch(`/subjects/name/${encodeURIComponent(nome.trim())}`);
  return handleResponse(response);
}

// ATUALIZAR MATÉRIA
export async function updateSubject(id, nome) {
  const response = await authFetch(`/subjects/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      nome: nome.trim(),
    }),
  });

  return handleResponse(response);
}

// EXCLUIR MATÉRIA
export async function deleteSubject(id) {
  const response = await authFetch(`/subjects/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}
