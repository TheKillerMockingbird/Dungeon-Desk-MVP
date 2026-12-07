
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MonstersList from './MonstersList';
import { getMonsters } from '../services/api';

vi.mock('../services/api', () => ({
  getMonsters: vi.fn(),
}));

vi.mock('../components/LoadingSpinner', () => ({
  default: () => <div>Loading monsters...</div>,
}));

vi.mock('../components/ErrorMessage', () => ({
  default: ({ message, onRetry }) => (
    <div>
      <p>{message}</p>
      <button onClick={onRetry}>Retry</button>
    </div>
  ),
}));

const mockMonsters = [
  { index: 'goblin', name: 'Goblin' },
  { index: 'adult-red-dragon', name: 'Adult Red Dragon' },
  { index: 'beholder', name: 'Beholder' },
  { index: 'skeleton', name: 'Skeleton' },
];

function renderMonstersPage() {
  return render(
    <MemoryRouter>
      <MonstersList />
    </MemoryRouter>
  );
}

describe('MonstersList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getMonsters.mockResolvedValue({ results: mockMonsters });
  });

  it('displays the Monsters heading', async () => {
    renderMonstersPage();

    expect(
      await screen.findByRole('heading', { name: 'Monsters' })
    ).toBeInTheDocument();
  });

  it('displays monsters returned by the API', async () => {
    renderMonstersPage();

    expect(await screen.findByText('Goblin')).toBeInTheDocument();
    expect(screen.getByText('Adult Red Dragon')).toBeInTheDocument();
    expect(screen.getByText('Beholder')).toBeInTheDocument();
    expect(screen.getByText('Skeleton')).toBeInTheDocument();
  });

  it('displays the total monster count', async () => {
    renderMonstersPage();

    expect(
      await screen.findByText(/Showing 4 of 4 creatures/)
    ).toBeInTheDocument();
  });

  it('searches monsters by name', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.type(
      screen.getByRole('searchbox', { name: /search monsters by name/i }),
      'Goblin'
    );

    expect(screen.getByText('Goblin')).toBeInTheDocument();
    expect(screen.queryByText('Beholder')).not.toBeInTheDocument();
    expect(screen.queryByText('Skeleton')).not.toBeInTheDocument();
  });

  it('searches monster names without case sensitivity', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.type(
      screen.getByRole('searchbox', { name: /search monsters by name/i }),
      'gObLiN'
    );

    expect(screen.getByText('Goblin')).toBeInTheDocument();
    expect(screen.queryByText('Beholder')).not.toBeInTheDocument();
  });

  it('supports partial monster name searches', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Adult Red Dragon');

    await user.type(
      screen.getByRole('searchbox', { name: /search monsters by name/i }),
      'dragon'
    );

    expect(screen.getByText('Adult Red Dragon')).toBeInTheDocument();
    expect(screen.queryByText('Goblin')).not.toBeInTheDocument();
  });

  it('updates the result count when searching', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.type(
      screen.getByRole('searchbox', { name: /search monsters by name/i }),
      'goblin'
    );

    expect(screen.getByText(/Showing 1 of 4 creatures/)).toBeInTheDocument();
  });

  it('displays an empty message when no monsters match', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.type(
      screen.getByRole('searchbox', { name: /search monsters by name/i }),
      'Unicorn'
    );

    expect(
      screen.getByText(/No monsters found/i)
    ).toBeInTheDocument();
  });

  it('restores all monsters when the search is cleared', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    const searchInput = screen.getByRole('searchbox', {
      name: /search monsters by name/i,
    });

    await user.type(searchInput, 'goblin');
    await user.clear(searchInput);

    expect(screen.getByText('Goblin')).toBeInTheDocument();
    expect(screen.getByText('Beholder')).toBeInTheDocument();
    expect(screen.getByText(/Showing 4 of 4 creatures/)).toBeInTheDocument();
  });

  it('sends the selected Challenge Rating to the API', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.selectOptions(
      screen.getByRole('combobox', { name: /filter by challenge rating/i }),
      '1'
    );

    await waitFor(() => {
      expect(getMonsters).toHaveBeenLastCalledWith('1');
    });
  });

  it('supports fractional Challenge Ratings', async () => {
    const user = userEvent.setup();
    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.selectOptions(
      screen.getByRole('combobox', { name: /filter by challenge rating/i }),
      '0.5'
    );

    await waitFor(() => {
      expect(getMonsters).toHaveBeenLastCalledWith('0.5');
    });
  });


it('reloads all monsters when All Challenge Ratings is selected', async () => {
  const user = userEvent.setup();
  renderMonstersPage();

  await screen.findByText('Goblin');

  const ratingSelect = screen.getByRole('combobox', {
    name: /filter by challenge rating/i,
  });

  await user.selectOptions(ratingSelect, '1');

  await waitFor(() => {
    expect(getMonsters).toHaveBeenLastCalledWith('1');
  });

  const updatedRatingSelect = await screen.findByRole('combobox', {
    name: /filter by challenge rating/i,
  });

  await user.selectOptions(updatedRatingSelect, '');

  await waitFor(() => {
    expect(getMonsters).toHaveBeenLastCalledWith('');
  });
});



  it('combines name searching with the selected Challenge Rating results', async () => {
    const user = userEvent.setup();

    getMonsters.mockImplementation((rating) => {
      if (rating === '1') {
        return Promise.resolve({
          results: [
            { index: 'goblin', name: 'Goblin' },
            { index: 'skeleton', name: 'Skeleton' },
          ],
        });
      }

      return Promise.resolve({ results: mockMonsters });
    });

    renderMonstersPage();

    await screen.findByText('Goblin');

    await user.selectOptions(
      screen.getByRole('combobox', { name: /filter by challenge rating/i }),
      '1'
    );

    await screen.findByText('Skeleton');

    await user.type(
      screen.getByRole('searchbox', { name: /search monsters by name/i }),
      'goblin'
    );

    expect(screen.getByText('Goblin')).toBeInTheDocument();
    expect(screen.queryByText('Skeleton')).not.toBeInTheDocument();
  });

  it('links monsters to their detail pages', async () => {
    renderMonstersPage();

    const goblinLink = await screen.findByRole('link', {
      name: 'Goblin',
    });

    expect(goblinLink).toHaveAttribute('href', '/monsters/goblin');
  });

  it('displays an empty message when the API returns no monsters', async () => {
    getMonsters.mockResolvedValue({ results: [] });

    renderMonstersPage();

    expect(
      await screen.findByText(/No monsters found/i)
    ).toBeInTheDocument();
  });

  it('displays an error message when the API request fails', async () => {
    getMonsters.mockRejectedValue(new Error('Network error'));

    renderMonstersPage();

    expect(await screen.findByText('Network error')).toBeInTheDocument();
  });

  it('allows retrying after an API error', async () => {
    const user = userEvent.setup();

    getMonsters
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ results: mockMonsters });

    renderMonstersPage();

    await screen.findByText('Network error');

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('Goblin')).toBeInTheDocument();
    expect(getMonsters).toHaveBeenCalledTimes(2);
  });
});
