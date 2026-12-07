
import { render, screen, act, cleanup } from '@testing-library/react';
import { FavoritesProvider, useFavorites } from './FavoritesContext';

function TestComponent() {
  const {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
  } = useFavorites();

  return (
    <div>
      <p data-testid="count">{favorites.length}</p>
      <p data-testid="is-fav">
        {isFavorite('goblin', 'monster') ? 'yes' : 'no'}
      </p>
      <p data-testid="favorite-name">
        {favorites[0]?.name || 'none'}
      </p>

      <button
        onClick={() =>
          toggleFavorite({
            index: 'goblin',
            name: 'Goblin',
            type: 'monster',
          })
        }
      >
        Toggle Goblin
      </button>

      <button
        onClick={() =>
          addFavorite({
            index: 'goblin',
            name: 'Goblin',
            type: 'monster',
          })
        }
      >
        Add Goblin
      </button>

      <button
        onClick={() => removeFavorite('goblin', 'monster')}
      >
        Remove Goblin
      </button>

      <button
        onClick={() =>
          addFavorite({
            index: 'invalid',
            name: 'Invalid',
            type: 123,
          })
        }
      >
        Add Invalid Favorite
      </button>
    </div>
  );
}

describe('FavoritesContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('starts with zero favorites and can toggle one', () => {
    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');
    expect(screen.getByTestId('is-fav')).toHaveTextContent('no');

    act(() => {
      screen.getByText('Toggle Goblin').click();
    });

    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('is-fav')).toHaveTextContent('yes');
  });

  it('prevents duplicate favorites', () => {
    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    act(() => {
      screen.getByText('Add Goblin').click();
      screen.getByText('Add Goblin').click();
    });

    expect(screen.getByTestId('count')).toHaveTextContent('1');
  });

  it('removes a favorite', () => {
    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    act(() => {
      screen.getByText('Add Goblin').click();
    });

    act(() => {
      screen.getByText('Remove Goblin').click();
    });

    expect(screen.getByTestId('count')).toHaveTextContent('0');
    expect(screen.getByTestId('is-fav')).toHaveTextContent('no');
  });

  it('rejects invalid favorites', () => {
    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    act(() => {
      screen.getByText('Add Invalid Favorite').click();
    });

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('handles malformed JSON in localStorage', () => {
    localStorage.setItem(
      'dungeon-desk-favorites',
      '{invalid json'
    );

    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('rejects non-array data in localStorage', () => {
    localStorage.setItem(
      'dungeon-desk-favorites',
      JSON.stringify({ name: 'Not an array' })
    );

    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('filters invalid favorites from localStorage', () => {
    localStorage.setItem(
      'dungeon-desk-favorites',
      JSON.stringify([
        {
          index: 'goblin',
          name: 'Goblin',
          type: 'monster',
        },
        {
          index: 'dragon',
          name: 'Dragon',
          type: 123,
        },
        {
          index: 'spell',
          name: 123,
          type: 'spell',
        },
      ])
    );

    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('favorite-name')).toHaveTextContent('Goblin');
  });

  it('persists favorites in localStorage', () => {
    const { unmount } = render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    act(() => {
      screen.getByText('Add Goblin').click();
    });

    expect(
      localStorage.getItem('dungeon-desk-favorites')
    ).not.toBeNull();

    unmount();

    render(
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(screen.getByTestId('favorite-name')).toHaveTextContent('Goblin');
  });
});
