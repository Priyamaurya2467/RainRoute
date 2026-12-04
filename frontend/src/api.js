
const API = (
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api'
).replace(/\/+$/, '');

export async function api(path, options = {}) {
  const token = localStorage.getItem('token');

  // Prevent duplicate slashes
  const endpoint = `${API}/${path.replace(/^\/+/, '')}`;

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { 'Content-Type': 'application/json' }),

    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (
      response.status === 401 &&
      path !== '/auth/login' &&
      path !== '/auth/register'
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    throw new Error(
      data.error || `Request failed: ${response.status}`
    );
  }

  return data;
}

export const asset = (path) => {
  return path
    ? API.replace(/\/api$/, '') + path
    : '';
};
