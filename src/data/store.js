import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getUser() {
  const raw = await AsyncStorage.getItem('pindrop_user');
  return raw ? JSON.parse(raw) : null;
}

export async function saveUser(user) {
  await AsyncStorage.setItem('pindrop_user', JSON.stringify(user));
}

export async function getGames() {
  const raw = await AsyncStorage.getItem('pindrop_games');
  return raw ? JSON.parse(raw) : [];
}

export async function saveGames(games) {
  await AsyncStorage.setItem('pindrop_games', JSON.stringify(games));
}

export async function addGame(game) {
  const games = await getGames();
  const updated = [game, ...games];
  await saveGames(updated);
  return updated;
}

export async function updateGame(id, changes) {
  const games = await getGames();
  const updated = games.map(g => g.id === id ? { ...g, ...changes } : g);
  await saveGames(updated);
  return updated;
}
