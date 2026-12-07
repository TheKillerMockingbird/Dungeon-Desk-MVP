
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext';
import Favorites from './Favorites';

const STORAGE_KEY = 'dungeon-desk-favorites';

const mockFavorites = [
  { index: 'goblin', name: 'Goblin', type: 'monster' },
  { index: 'fireball', name: 'Fireball', type: 'spell' },
  { index: 'longsword', name: 'Longsword', type: 'item' },
];

function renderFavorites(favorites = []) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));

  return render(
    <MemoryRouter>
      <FavoritesProvider>
        <Favorites />
      </FavoritesProvider>
    </MemoryRouter>
  );
}

describe('Favorites Page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // 1. Basic page rendering
  it('renders the Favorites page heading', () => {
    renderFavorites();

    expect(
      screen.getByRole('heading', { name: /my favorites/i })
    ).toBeInTheDocument();
  });

  // 2. Empty state
  it('displays an empty state when there are no favorites', () => {
    renderFavorites();

    expect(
      screen.getByRole('heading', { name: /no favorites yet/i })
    ).toBeInTheDocument();
  });

  // 3. Empty state description
  it('displays helpful text in the empty state', () => {
    renderFavorites();

    expect(
      screen.getByText(/you haven't saved anything/i)
    ).toBeInTheDocument();
  });

  // 4. Browse monsters link
  it('provides a link to browse monsters', () => {
    renderFavorites();

    expect(
      screen.getByRole('link', { name: /browse monsters/i })
    ).toHaveAttribute('href', '/monsters');
  });

  // 5. Browse spells link
  it('provides a link to browse spells', () => {
    renderFavorites();

    expect(
      screen.getByRole('link', { name: /browse spells/i })
    ).toHaveAttribute('href', '/spells');
  });

  // 6. Browse equipment link
  it('provides a link to browse equipment', () => {
    renderFavorites();

    expect(
      screen.getByRole('link', { name: /browse equipment/i })
    ).toHaveAttribute('href', '/equipment');
  });

  // 7. Display all favorites
  it('displays all favorited items', () => {
    renderFavorites(mockFavorites);

    expect(screen.getByText('Goblin')).toBeInTheDocument();
    expect(screen.getByText('Fireball')).toBeInTheDocument();
    expect(screen.getByText('Longsword')).toBeInTheDocument();
  });

  // 8. Display monster category
  it('identifies monsters with the correct category label', () => {
    renderFavorites(mockFavorites);

    const goblinLink = screen.getByRole('link', { name: 'Goblin' });
    const goblinCard = goblinLink.closest('li');

    expect(within(goblinCard).getByText('Monster')).toBeInTheDocument();
  });

  // 9. Display spell category
  it('identifies spells with the correct category label', () => {
    renderFavorites(mockFavorites);

    const fireballLink = screen.getByRole('link', { name: 'Fireball' });
    const fireballCard = fireballLink.closest('li');

    expect(within(fireballCard).getByText('Spell')).toBeInTheDocument();
  });

  // 10. Display equipment category
  it('identifies equipment with the correct category label', () => {
    renderFavorites(mockFavorites);

    const longswordLink = screen.getByRole('link', { name: 'Longsword' });
    const equipmentCard = longswordLink.closest('li');

    expect(
      within(equipmentCard).getByText('Equipment')
    ).toBeInTheDocument();
  });

  // 11. Correct monster detail link
  it('links monsters to their detail pages', () => {
    renderFavorites(mockFavorites);

    expect(
      screen.getByRole('link', { name: 'Goblin' })
    ).toHaveAttribute('href', '/monsters/goblin');
  });

  // 12. Correct spell detail link
  it('links spells to their detail pages', () => {
    renderFavorites(mockFavorites);

    expect(
      screen.getByRole('link', { name: 'Fireball' })
    ).toHaveAttribute('href', '/spells/fireball');
  });

  // 13. Correct equipment detail link
  it('links equipment to their detail pages', () => {
    renderFavorites(mockFavorites);

    expect(
      screen.getByRole('link', { name: 'Longsword' })
    ).toHaveAttribute('href', '/equipment/longsword');
  });

  // 14. Display correct favorite count
  it('displays the total number of favorites', () => {
    renderFavorites(mockFavorites);

    expect(screen.getByText('3 saved items')).toBeInTheDocument();
  });

  // 15. Singular favorite count
  it('uses singular wording when there is only one favorite', () => {
    renderFavorites([mockFavorites[0]]);

    expect(screen.getByText('1 saved item')).toBeInTheDocument();
  });

  // 16. Remove a favorite
  it('removes a favorite when the remove button is clicked', async () => {
    const user = userEvent.setup();

    renderFavorites(mockFavorites);

    await user.click(
      screen.getByRole('button', {
        name: /remove goblin from favorites/i,
      })
    );

    expect(screen.queryByText('Goblin')).not.toBeInTheDocument();
    expect(screen.getByText('2 saved items')).toBeInTheDocument();
  });

  // 17. Remove button accessibility
  it('provides accessible labels for remove buttons', () => {
    renderFavorites(mockFavorites);

    expect(
      screen.getByRole('button', {
        name: /remove goblin from favorites/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /remove fireball from favorites/i,
      })
    ).toBeInTheDocument();
  });

  // 18. Empty state after removing the last favorite
  it('displays the empty state after removing the last favorite', async () => {
    const user = userEvent.setup();

    renderFavorites([mockFavorites[0]]);

    await user.click(
      screen.getByRole('button', {
        name: /remove goblin from favorites/i,
      })
    );

    expect(
      screen.getByRole('heading', { name: /no favorites yet/i })
    ).toBeInTheDocument();
  });

  // 19. Unknown category handling
  it('handles an unknown favorite category gracefully', () => {
    renderFavorites([
      { index: 'unknown-item', name: 'Mystery Item', type: 'unknown' },
    ]);

    expect(screen.getByText('Mystery Item')).toBeInTheDocument();
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });

  // 20. Unknown category does not create a broken detail link
  it('does not create a detail link for an unknown category', () => {
    renderFavorites([
      { index: 'unknown-item', name: 'Mystery Item', type: 'unknown' },
    ]);

    expect(
      screen.queryByRole('link', { name: 'Mystery Item' })
    ).not.toBeInTheDocument();
  });
});
