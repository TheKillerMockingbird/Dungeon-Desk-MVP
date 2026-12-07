
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SpellsList from './SpellsList';
import { getSpells } from '../services/api';

vi.mock('../services/api', () => ({
  getSpells: vi.fn(),
}));

vi.mock('../components/LoadingSpinner', () => ({
  default: () => <div>Loading spells...</div>,
}));

vi.mock('../components/ErrorMessage', () => ({
  default: ({ message, onRetry }) => (
    <div>
      <p>{message}</p>
      <button onClick={onRetry}>Retry</button>
    </div>
  ),
}));

const mockSpells = [
  { index: 'fireball', name: 'Fireball' },
  { index: 'magic-missile', name: 'Magic Missile' },
  { index: 'shield', name: 'Shield' },
  { index: 'cure-wounds', name: 'Cure Wounds' },
];

function renderSpellsPage() {
  return render(
    <MemoryRouter>
      <SpellsList />
    </MemoryRouter>
  );
}

describe('SpellsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSpells.mockResolvedValue({ results: mockSpells });
  });

  it('displays the Spells heading', async () => {
    renderSpellsPage();

    expect(
      await screen.findByRole('heading', { name: 'Spells' })
    ).toBeInTheDocument();
  });

  it('displays spells returned by the API', async () => {
    renderSpellsPage();

    expect(await screen.findByText('Fireball')).toBeInTheDocument();
    expect(screen.getByText('Magic Missile')).toBeInTheDocument();
    expect(screen.getByText('Shield')).toBeInTheDocument();
    expect(screen.getByText('Cure Wounds')).toBeInTheDocument();
  });

  it('displays the total spell count', async () => {
    renderSpellsPage();

    expect(
      await screen.findByText(/Showing 4 of 4 spells/)
    ).toBeInTheDocument();
  });

  it('searches spells by name', async () => {
    const user = userEvent.setup();
    renderSpellsPage();

    await screen.findByText('Fireball');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search spells by name/i,
      }),
      'Fireball'
    );

    expect(screen.getByText('Fireball')).toBeInTheDocument();
    expect(screen.queryByText('Shield')).not.toBeInTheDocument();
    expect(screen.queryByText('Cure Wounds')).not.toBeInTheDocument();
  });

  it('searches spell names without case sensitivity', async () => {
    const user = userEvent.setup();
    renderSpellsPage();

    await screen.findByText('Fireball');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search spells by name/i,
      }),
      'fIrEbAlL'
    );

    expect(screen.getByText('Fireball')).toBeInTheDocument();
    expect(screen.queryByText('Shield')).not.toBeInTheDocument();
  });

  it('supports partial spell name searches', async () => {
    const user = userEvent.setup();
    renderSpellsPage();

    await screen.findByText('Magic Missile');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search spells by name/i,
      }),
      'missile'
    );

    expect(screen.getByText('Magic Missile')).toBeInTheDocument();
    expect(screen.queryByText('Fireball')).not.toBeInTheDocument();
  });

  it('updates the result count when searching', async () => {
    const user = userEvent.setup();
    renderSpellsPage();

    await screen.findByText('Fireball');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search spells by name/i,
      }),
      'shield'
    );

    expect(screen.getByText(/Showing 1 of 4 spells/)).toBeInTheDocument();
  });

  it('displays an empty message when no spells match', async () => {
    const user = userEvent.setup();
    renderSpellsPage();

    await screen.findByText('Fireball');

    await user.type(
      screen.getByRole('searchbox', {
        name: /search spells by name/i,
      }),
      'Teleport'
    );

    expect(
      screen.getByText(/No spells found matching "Teleport"/i)
    ).toBeInTheDocument();
  });

  it('restores all spells when the search is cleared', async () => {
    const user = userEvent.setup();
    renderSpellsPage();

    await screen.findByText('Fireball');

    const searchInput = screen.getByRole('searchbox', {
      name: /search spells by name/i,
    });

    await user.type(searchInput, 'fireball');
    await user.clear(searchInput);

    expect(screen.getByText('Fireball')).toBeInTheDocument();
    expect(screen.getByText('Shield')).toBeInTheDocument();
    expect(screen.getByText(/Showing 4 of 4 spells/)).toBeInTheDocument();
  });

  it('links spells to their detail pages', async () => {
    renderSpellsPage();

    const fireballLink = await screen.findByRole('link', {
      name: 'Fireball',
    });

    expect(fireballLink).toHaveAttribute('href', '/spells/fireball');
  });

  it('displays an empty message when the API returns no spells', async () => {
    getSpells.mockResolvedValue({ results: [] });

    renderSpellsPage();

    expect(
      await screen.findByText(/No spells found/i)
    ).toBeInTheDocument();
  });

  it('displays an error message when the API request fails', async () => {
    getSpells.mockRejectedValue(new Error('Network error'));

    renderSpellsPage();

    expect(await screen.findByText('Network error')).toBeInTheDocument();
  });

  it('allows retrying after an API error', async () => {
    const user = userEvent.setup();

    getSpells
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ results: mockSpells });

    renderSpellsPage();

    await screen.findByText('Network error');

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Fireball')).toBeInTheDocument();
    expect(getSpells).toHaveBeenCalledTimes(2);
  });
});
