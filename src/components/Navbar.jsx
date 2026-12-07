
import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import styles from './Navbar.module.css';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { favorites } = useFavorites();
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');

    try {
      const result = await logout();

      if (!result.success) {
        setLogoutError(result.message);
      }
    } catch {
      setLogoutError('Unable to log out. Please try again.');
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <NavLink to="/">Dungeon Desk</NavLink>
        {favorites.length > 0 && (
          <span className={styles.favCount}>★ {favorites.length}</span>
        )}
      </div>

      <ul className={styles.navLinks}>
        <li>
          <NavLink
            to="/monsters"
            className={({ isActive }) =>
              isActive ? styles.active : undefined
            }
          >
            Monsters
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/spells"
            className={({ isActive }) =>
              isActive ? styles.active : undefined
            }
          >
            Spells
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/equipment"
            className={({ isActive }) =>
              isActive ? styles.active : undefined
            }
          >
            Equipment
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              isActive ? styles.active : undefined
            }
          >
            Favorites
          </NavLink>
        </li>

        <li>
          <NavLink
            to="/campaigns"
            className={({ isActive }) =>
              isActive ? styles.active : undefined
            }
          >
            Campaigns
          </NavLink>
        </li>
      </ul>

      <div className={styles.authSection}>
        {isAuthenticated ? (
          <>
            <span className={styles.username}>
              Hi, {user.username || user.email}
            </span>

            <Link to="/profile" className={styles.authLink}>
              Profile
            </Link>

            <button
              onClick={handleLogout}
              className={styles.logoutBtn}
            >
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className={styles.authLink}>
              Log In
            </Link>

            <Link to="/register" className={styles.authLink}>
              Register
            </Link>
          </>
        )}

        {logoutError && (
          <p role="alert">{logoutError}</p>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
