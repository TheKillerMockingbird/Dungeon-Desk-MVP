
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSpells } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import styles from './SpellsList.module.css';

function SpellsList() {
  const [spells, setSpells] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadSpells = () => {
    setLoading(true);
    setError(null);

    getSpells()
      .then((data) => {
        setSpells(data.results || []);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load spells');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSpells();
  }, []);

  const filteredSpells = spells.filter((spell) =>
    spell.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={loadSpells} />;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Spells</h1>
        <p>
          Showing {filteredSpells.length} of {spells.length} spells from the SRD
        </p>
      </header>

      <div className={styles.searchContainer}>
        <label htmlFor="spell-search">Search spells by name</label>
        <input
          id="spell-search"
          type="search"
          placeholder="Try Fireball, Magic Missile, Shield..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className={styles.searchInput}
        />
      </div>

      {filteredSpells.length > 0 ? (
        <ul className={styles.list}>
          {filteredSpells.map((spell) => (
            <li key={spell.index}>
              <Link
                to={`/spells/${spell.index}`}
                className={styles.item}
              >
                {spell.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyMessage}>
          No spells found matching "{searchTerm}".
        </p>
      )}
    </div>
  );
}

export default SpellsList;
