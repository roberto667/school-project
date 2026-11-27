// Encapsula consultas e gravações de notas associadas às atribuições de ensino.
import { authFetch } from "./api";

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || `Erro na operação (${response.status}).`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export async function getGradesByAssignment(assignmentId) {
  const response = await authFetch(`/grades/assignment/${assignmentId}`);
  return handleResponse(response);
}

export async function getCurrentStudentGrades(enrollmentId) {
  const response = await authFetch(
    `/students/me/enrollments/${enrollmentId}/grades`,
  );
  return handleResponse(response);
}

export async function createGrade(data) {
  const response = await authFetch("/grades", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}

export async function updateGrade(id, data) {
  const response = await authFetch(`/grades/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return handleResponse(response);
}
