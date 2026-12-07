
import { createContext, useContext, useState, useEffect } from 'react';

const FavoritesContext = createContext(null);

function isValidFavorite(favorite) {
  return (
    favorite &&
    typeof favorite.index === 'string' &&
    favorite.index.trim().length > 0 &&
    typeof favorite.name === 'string' &&
    favorite.name.trim().length > 0 &&
    typeof favorite.type === 'string' &&
    favorite.type.trim().length > 0
  );
}

function validateFavorites(data) {
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .filter(isValidFavorite)
    .map((favorite) => ({
      index: favorite.index,
      name: favorite.name,
      type: favorite.type,
    }));
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('dungeon-desk-favorites');

      if (!saved) return [];

      return validateFavorites(JSON.parse(saved));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'dungeon-desk-favorites',
        JSON.stringify(favorites)
      );
    } catch (error) {
      console.error('Unable to save favorites:', error);
    }
  }, [favorites]);

  const addFavorite = (item) => {
    if (!isValidFavorite(item)) {
      return;
    }

    setFavorites((prev) => {
      if (
        prev.some(
          (fav) =>
            fav.index === item.index && fav.type === item.type
        )
      ) {
        return prev;
      }

      return [
        ...prev,
        {
          index: item.index,
          name: item.name,
          type: item.type,
        },
      ];
    });
  };

  const removeFavorite = (index, type) => {
    setFavorites((prev) =>
      prev.filter(
        (fav) => !(fav.index === index && fav.type === type)
      )
    );
  };

  const isFavorite = (index, type) => {
    return favorites.some(
      (fav) => fav.index === index && fav.type === type
    );
  };

  const toggleFavorite = (item) => {
    if (!isValidFavorite(item)) {
      return;
    }

    if (isFavorite(item.index, item.type)) {
      removeFavorite(item.index, item.type);
    } else {
      addFavorite(item);
    }
  };

  const value = {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error(
      'useFavorites must be used within a FavoritesProvider'
    );
  }

  return context;
}
