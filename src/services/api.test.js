
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import {
  getMonsters,
  getSpells,
  getEquipment,
  getMonster,
  getSpell,
  getEquipmentItem,
} from './api';

const BASE_URL = 'https://www.dnd5eapi.co/api';

describe('API service', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function mockSuccessfulResponse(data) {
    fetch.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(data),
    });
  }

  function expectFetchWithTimeout(url) {
    expect(fetch).toHaveBeenCalledWith(
      url,
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      })
    );
  }

  it('fetches the monster list', async () => {
    const mockData = { results: [{ index: 'goblin', name: 'Goblin' }] };
    mockSuccessfulResponse(mockData);

    const result = await getMonsters();

    expectFetchWithTimeout(`${BASE_URL}/monsters`);
    expect(result).toEqual(mockData);
  });

  it('fetches monsters filtered by Challenge Rating', async () => {
    mockSuccessfulResponse({ results: [] });

    await getMonsters('5');

    expectFetchWithTimeout(
      `${BASE_URL}/monsters?challenge_rating=5`
    );
  });

  it('supports fractional Challenge Ratings', async () => {
    mockSuccessfulResponse({ results: [] });

    await getMonsters('0.5');

    expectFetchWithTimeout(
      `${BASE_URL}/monsters?challenge_rating=0.5`
    );
  });

  it('encodes special characters in the Challenge Rating parameter', async () => {
    mockSuccessfulResponse({ results: [] });

    await getMonsters('test value');

    expectFetchWithTimeout(
      `${BASE_URL}/monsters?challenge_rating=test%20value`
    );
  });

  it('fetches the spell list', async () => {
    const mockData = { results: [{ index: 'fireball', name: 'Fireball' }] };
    mockSuccessfulResponse(mockData);

    const result = await getSpells();

    expectFetchWithTimeout(`${BASE_URL}/spells`);
    expect(result).toEqual(mockData);
  });

  it('fetches the equipment list', async () => {
    const mockData = { results: [{ index: 'longsword', name: 'Longsword' }] };
    mockSuccessfulResponse(mockData);

    const result = await getEquipment();

    expectFetchWithTimeout(`${BASE_URL}/equipment`);
    expect(result).toEqual(mockData);
  });

  it('fetches an individual monster by index', async () => {
    const mockData = { index: 'goblin', name: 'Goblin' };
    mockSuccessfulResponse(mockData);

    const result = await getMonster('goblin');

    expectFetchWithTimeout(`${BASE_URL}/monsters/goblin`);
    expect(result).toEqual(mockData);
  });

  it('fetches an individual spell by index', async () => {
    const mockData = { index: 'fireball', name: 'Fireball' };
    mockSuccessfulResponse(mockData);

    const result = await getSpell('fireball');

    expectFetchWithTimeout(`${BASE_URL}/spells/fireball`);
    expect(result).toEqual(mockData);
  });

  it('fetches an individual equipment item by index', async () => {
    const mockData = { index: 'longsword', name: 'Longsword' };
    mockSuccessfulResponse(mockData);

    const result = await getEquipmentItem('longsword');

    expectFetchWithTimeout(`${BASE_URL}/equipment/longsword`);
    expect(result).toEqual(mockData);
  });

  it('throws an error when the API response is unsuccessful', async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 404,
    });

    await expect(getMonsters()).rejects.toThrow('API error: 404');
  });

  it('propagates network errors', async () => {
    fetch.mockRejectedValue(new Error('Network unavailable'));

    await expect(getMonsters()).rejects.toThrow('Network unavailable');
  });

  it('propagates JSON parsing errors', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
    });

    await expect(getMonsters()).rejects.toThrow('Invalid JSON');
  });
});
