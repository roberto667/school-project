// Centraliza chamadas da API para matrículas, elegibilidade e matrículas do aluno atual.
import { authFetch } from "./api";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(error?.message || `Erro na operação (${response.status}).`);
  }

  if (response.status === 204) return null;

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

// LISTAR MATRÍCULAS (COM PAGINAÇÃO)
export async function getEnrollmentsPaginated(page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const response = await authFetch(`/enrollments?${buildPageParams(page, size, sortBy, sortDir)}`);
  return handleResponse(response);
}

// BUSCAR MATRÍCULAS COM PAGINAÇÃO
export async function searchEnrollmentsPaginated(query, page = 0, size = 10, sortBy = "id", sortDir = "asc") {
  const params = new URLSearchParams();
  if (query) params.append("q", query);
  params.append("page", String(page));
  params.append("size", String(size));
  params.append("sortBy", sortBy);
  params.append("sortDir", sortDir);

  const response = await authFetch(`/enrollments/search?${params.toString()}`);
  return handleResponse(response);
}

// LISTAR TODAS AS MATRÍCULAS (SEM PAGINAÇÃO - PARA COMPATIBILIDADE)
export async function getEnrollments() {
  const response = await authFetch("/enrollments/all");
  return handleResponse(response);
}

export async function getStudentsForEnrollment() {
  const response = await authFetch("/students/all");
  return handleResponse(response);
}

export async function getClassroomsForEnrollment() {
  const response = await authFetch("/classrooms/all");
  return handleResponse(response);
}

export async function createEnrollment(data) {
  const response = await authFetch("/enrollments", {
    method: "POST",
    body: JSON.stringify({
      studentId: Number(data.studentId),
      classroomId: Number(data.classroomId),
      status: data.status,
    }),
  });

  return handleResponse(response);
}

export async function updateEnrollment(id, data) {
  const response = await authFetch(`/enrollments/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      studentId: Number(data.studentId),
      classroomId: Number(data.classroomId),
      status: data.status,
    }),
  });

  return handleResponse(response);
}

export async function updateEnrollmentStatus(id, status) {
  const params = new URLSearchParams({ status });

  const response = await authFetch(
    `/enrollments/${id}/status?${params.toString()}`,
    { method: "PUT" },
  );

  return handleResponse(response);
}

export async function deleteEnrollment(id) {
  const response = await authFetch(`/enrollments/${id}`, {
    method: "DELETE",
  });

  return handleResponse(response);
}

export async function getEligibleStudents(classroomId) {
  const params = new URLSearchParams({
    classroomId: String(classroomId),
  });

  const response = await authFetch(
    `/enrollments/eligible?${params.toString()}`,
  );

  return handleResponse(response);
}

export async function getStudentsWithoutEnrollments() {
  const response = await authFetch("/enrollments/without-history");
  return handleResponse(response);
}

export async function getEnrollmentsByClassroom(classroomId) {
  const response = await authFetch(`/enrollments/classroom/${classroomId}`);
  return handleResponse(response);
}

export async function getCurrentStudentEnrollments() {
  const response = await authFetch("/students/me/enrollments");
  return handleResponse(response);
}
