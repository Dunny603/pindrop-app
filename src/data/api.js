export const BACKEND = 'https://pindrop-backend-wy2o.onrender.com';

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

export async function createGame(gameData) {
  const res = await fetchWithTimeout(`${BACKEND}/api/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(gameData),
  }, 8000);
  return res.json();
}

export async function fetchGame(id) {
  const res = await fetchWithTimeout(`${BACKEND}/api/games/${id}`, {}, 8000);
  return res.json();
}

export async function submitGuess(id, guessText) {
  const res = await fetchWithTimeout(`${BACKEND}/api/games/${id}/guess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ guessText }),
  }, 8000);
  return res.json();
}

export async function approveGuess(id, approved) {
  const res = await fetchWithTimeout(`${BACKEND}/api/games/${id}/approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ approved }),
  }, 8000);
  return res.json();
}
