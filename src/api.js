export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const fetchWithAuth = async (endpoint, options = {}) => {
  const opts = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    credentials: 'include'
  };
  const res = await fetch(`${API_URL}${endpoint}`, opts);
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('isAuthenticated');
      window.location.href = '/';
    }
    const err = await res.json();
    throw new Error(err.error || 'API Error');
  }
  return res.json();
};

export const getFavorites = () => fetchWithAuth('/favorites');
export const addFavorite = (pokemon_id) => fetchWithAuth('/favorites', { method: 'POST', body: JSON.stringify({ pokemon_id }) });
export const removeFavorite = (pokemon_id) => fetchWithAuth(`/favorites/${pokemon_id}`, { method: 'DELETE' });

export const getTeams = () => fetchWithAuth('/teams');
export const createTeam = (name) => fetchWithAuth('/teams', { method: 'POST', body: JSON.stringify({ name }) });
export const deleteTeam = (id) => fetchWithAuth(`/teams/${id}`, { method: 'DELETE' });
export const addTeamMember = (id, pokemon_id) => fetchWithAuth(`/teams/${id}/members`, { method: 'POST', body: JSON.stringify({ pokemon_id }) });
export const removeTeamMember = (id, pokemon_id) => fetchWithAuth(`/teams/${id}/members/${pokemon_id}`, { method: 'DELETE' });
