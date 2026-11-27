// Encapsula operações de atribuições de ensino e sua busca paginada.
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

// CRIAR ATRIBUIÇÃO DE ENSINO
export async function createTeachingAssignment(teacherId, classroomId, subjectId) {
  const response = await authFetch("/teaching-assignments", {
    method: "POST",
    body: JSON.stringify({
      teacherId: Number(teacherId),
      classroomId: Number(classroomId),
      subjectId: Number(subjectId),
    }),
  });

  return handleResponse(response);
}

// LISTAR ATRIBUIÇÕES (COM PAGINAÇÃO)
export async function getTeachingAssignmentsPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/teaching-assignments?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR ATRIBUIÇÕES COM PAGINAÇÃO
export async function searchTeachingAssignmentsPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/teaching-assignments/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODAS AS ATRIBUIÇÕES (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getTeachingAssignments() {
  const response = await authFetch("/teaching-assignments/all");
  return handleResponse(response);
}

// BUSCAR POR ID
export async function getTeachingAssignment(id) {
  const response = await authFetch(`/teaching-assignments/${id}`);
  return handleResponse(response);
}

// BUSCAR POR PROFESSOR
export async function getTeachingAssignmentsByTeacher(teacherId) {
  const response = await authFetch(`/teaching-assignments/teacher/${teacherId}`);
  return handleResponse(response);
}

// BUSCAR POR TURMA
export async function getTeachingAssignmentsByClassroom(classroomId) {
  const response = await authFetch(`/teaching-assignments/classroom/${classroomId}`);
  return handleResponse(response);
}

// BUSCAR POR MATÉRIA
export async function getTeachingAssignmentsBySubject(subjectId) {
  const response = await authFetch(`/teaching-assignments/subject/${subjectId}`);
  return handleResponse(response);
}

// EXCLUIR ATRIBUIÇÃO
export async function deleteTeachingAssignment(id) {
  const response = await authFetch(`/teaching-assignments/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}

// ATUALIZAR ATRIBUIÇÃO (PUT)
export async function updateTeachingAssignment(id, teacherId, classroomId, subjectId) {
  const response = await authFetch(`/teaching-assignments/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      teacherId: Number(teacherId),
      classroomId: Number(classroomId),
      subjectId: Number(subjectId),
    }),
  });

  return handleResponse(response);
}