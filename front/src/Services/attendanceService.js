// Encapsula consultas e gravações de presença vinculadas às atribuições de ensino.
import { authFetch } from "./api";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || `Erro na operação (${response.status}).`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export async function getAttendancesByAssignment(assignmentId) {
  const response = await authFetch(`/attendances/assignment/${assignmentId}`);
  return handleResponse(response);
}

export async function getCurrentStudentAttendances(enrollmentId) {
  const response = await authFetch(
    `/students/me/enrollments/${enrollmentId}/attendances`,
  );
  return handleResponse(response);
}

export async function createAttendance(data) {
  const response = await authFetch("/attendances", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateAttendance(id, data) {
  const response = await authFetch(`/attendances/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}
