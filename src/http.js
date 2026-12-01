export const API_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_URL) {
  throw new Error(
    'VITE_API_BASE_URL is not set. Create a .env file (see .env.example).'
  );
}

export const imageUrl = (src) => `${API_URL}/${src}`;

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'El servidor rechazó la solicitud.');
  }

  return data;
}

const jsonBody = (payload) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});

export async function fetchPlaces() {
  const data = await request('/places');
  return data.places;
}

export async function fetchUsers() {
  const data = await request('/users');
  return data.users;
}

export async function createUser(name) {
  const data = await request('/users', {
    method: 'POST',
    ...jsonBody({ name }),
  });

  return data.user;
}

export async function deleteUser(userId) {
  await request(`/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });
}

export async function fetchUserPlaces(userId) {
  const data = await request(`/user-places/${encodeURIComponent(userId)}`);
  return data.places;
}

export async function updateUserPlaces(userId, places) {
  await request(`/user-places/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    ...jsonBody({ places }),
  });
}

export async function fetchPreferences(userId) {
  const data = await request(`/preferences/${encodeURIComponent(userId)}`);
  return data.preferences;
}

export async function updatePreferences(userId, preferences) {
  const data = await request(`/preferences/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    ...jsonBody(preferences),
  });

  return data.preferences;
}
