
const BASE_URL = 'https://www.dnd5eapi.co/api';

async function fetchFromApi(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

function validateIndex(index) {
  if (
    typeof index !== 'string' ||
    !/^[a-z0-9-]+$/i.test(index)
  ) {
    throw new Error('Invalid API resource index');
  }

  return encodeURIComponent(index);
}

export function getMonsters(challengeRating = '') {
  const query = challengeRating !== ''
    ? `?challenge_rating=${encodeURIComponent(challengeRating)}`
    : '';

  return fetchFromApi(`/monsters${query}`);
}

export function getSpells() {
  return fetchFromApi('/spells');
}

export function getEquipment() {
  return fetchFromApi('/equipment');
}

export function getMonster(index) {
  return fetchFromApi(`/monsters/${validateIndex(index)}`);
}

export function getSpell(index) {
  return fetchFromApi(`/spells/${validateIndex(index)}`);
}

export function getEquipmentItem(index) {
  return fetchFromApi(`/equipment/${validateIndex(index)}`);
}
