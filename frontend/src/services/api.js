const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const errorMessage =
      (payload && payload.message) ||
      `Request failed with status ${response.status}.`;
    const error = new Error(errorMessage);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function fetchStudents() {
  const payload = await request('/students', { method: 'GET' });
  return Array.isArray(payload?.data) ? payload.data : [];
}

export async function createStudentRecord(studentData) {
  const payload = await request('/students', {
    method: 'POST',
    body: JSON.stringify({
      name: studentData.name,
      email: studentData.email,
      age: Number(studentData.age),
      course: studentData.course,
    }),
  });
  return payload;
}

export async function updateStudentRecord(id, studentData) {
  const payload = await request(`/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: studentData.name,
      email: studentData.email,
      age: Number(studentData.age),
      course: studentData.course,
    }),
  });
  return payload;
}

export async function deleteStudentRecord(id) {
  const payload = await request(`/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return payload;
}

export { API_BASE_URL };
