// Encapsula operações de consulta e manutenção de turmas, incluindo busca paginada.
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

export async function createClassroom(name, schoolGradeId, academicYear) {
  const response = await authFetch("/classrooms", {
    method: "POST",
    body: JSON.stringify({
      name: name.trim(),
      schoolGradeId: Number(schoolGradeId),
      academicYear: Number(academicYear),
    }),
  });

  return handleResponse(response);
}

// LISTAR TURMAS (COM PAGINAÇÃO)
export async function getClassroomsPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/classrooms?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR TURMAS COM PAGINAÇÃO
export async function searchClassroomsPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/classrooms/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODAS AS TURMAS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getClassrooms() {
  const response = await authFetch("/classrooms/all");
  return handleResponse(response);
}

export async function getClassroom(id) {
  const response = await authFetch(`/classrooms/${id}`);
  return handleResponse(response);
}

export async function getClassroomsByYear(academicYear) {
  const response = await authFetch(`/classrooms/year/${academicYear}`);
  return handleResponse(response);
}

export async function getClassroomsBySchoolGrade(schoolGradeId) {
  const response = await authFetch(`/classrooms/school-grade/${schoolGradeId}`);
  return handleResponse(response);
}

// Busca por grau + ano (endpoint original renomeado para /by-grade-year)
export async function searchClassroomsByGradeYear(schoolGradeId, academicYear) {
  const params = new URLSearchParams({
    schoolGradeId: String(schoolGradeId),
    academicYear: String(academicYear),
  });

  const response = await authFetch(`/classrooms/by-grade-year?${params.toString()}`);
  return handleResponse(response);
}

export async function updateClassroom(id, name, schoolGradeId, academicYear) {
  const response = await authFetch(`/classrooms/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: name.trim(),
      schoolGradeId: Number(schoolGradeId),
      academicYear: Number(academicYear),
    }),
  });

  return handleResponse(response);
}

export async function deleteClassroom(id) {
  const response = await authFetch(`/classrooms/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}
