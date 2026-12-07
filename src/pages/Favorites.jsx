
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import styles from './Favorites.module.css';

function Favorites() {
  const { favorites, removeFavorite } = useFavorites();

  const getItemPath = (favorite) => {
    switch (favorite.type) {
      case 'monster':
        return `/monsters/${favorite.index}`;
      case 'spell':
        return `/spells/${favorite.index}`;
      case 'item':
        return `/equipment/${favorite.index}`;
      default:
        return null;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'monster':
        return 'Monster';
      case 'spell':
        return 'Spell';
      case 'item':
        return 'Equipment';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>My Favorites</h1>
        <p>
          Your personal collection of saved monsters, spells, and equipment.
        </p>
      </header>

      {favorites.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>★</div>
          <h2>No Favorites Yet</h2>
          <p>
            You haven't saved anything to your favorites.
            Explore the library and add some items to your collection!
          </p>

          <div className={styles.browseLinks}>
            <Link to="/monsters">Browse Monsters</Link>
            <Link to="/spells">Browse Spells</Link>
            <Link to="/equipment">Browse Equipment</Link>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.favoritesInfo}>
            <p>
              {favorites.length} saved{' '}
              {favorites.length === 1 ? 'item' : 'items'}
            </p>
          </div>

          <ul className={styles.list}>
            {favorites.map((favorite) => {
              const itemPath = getItemPath(favorite);

              return (
                <li
                  key={`${favorite.type}-${favorite.index}`}
                  className={styles.card}
                >
                  <div className={styles.itemInfo}>
                    <span className={styles.type}>
                      {getTypeLabel(favorite.type)}
                    </span>

                    {itemPath ? (
                      <Link
                        to={itemPath}
                        className={styles.itemName}
                      >
                        {favorite.name}
                      </Link>
                    ) : (
                      <span className={styles.itemName}>
                        {favorite.name}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() =>
                      removeFavorite(favorite.index, favorite.type)
                    }
                    aria-label={`Remove ${favorite.name} from favorites`}
                  >
                    ★ Remove
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

export default Favorites;
