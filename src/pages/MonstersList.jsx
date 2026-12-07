
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMonsters } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import styles from './MonstersList.module.css';

const challengeRatings = [
  '0',
  '0.125',
  '0.25',
  '0.5',
  ...Array.from({ length: 30 }, (_, i) => String(i + 1)),
];

function MonstersList() {
  const [monsters, setMonsters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [challengeRating, setChallengeRating] = useState('');

  const loadMonsters = useCallback(() => {
    setLoading(true);
    setError(null);

    getMonsters(challengeRating)
      .then((data) => {
        setMonsters(
  Array.isArray(data.results) ? data.results : []
);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load monsters');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [challengeRating]);

  useEffect(() => {
    loadMonsters();
  }, [loadMonsters]);

  const filteredMonsters = monsters.filter((monster) =>
    monster.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={loadMonsters} />;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Monsters</h1>
        <p>
          Showing {filteredMonsters.length} of {monsters.length} creatures
          from the SRD
        </p>
      </header>

      <div className={styles.filters}>
        <div className={styles.searchContainer}>
          <label htmlFor="monster-search">
            Search monsters by name
          </label>
          <input
            id="monster-search"
            type="search"
            placeholder="Try Beholder, Dragon, Goblin..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterContainer}>
          <label htmlFor="challenge-rating">
            Filter by Challenge Rating
          </label>
          <select
            id="challenge-rating"
            value={challengeRating}
            onChange={(event) => setChallengeRating(event.target.value)}
            className={styles.filterSelect}
          >
            <option value="">All Challenge Ratings</option>
            {challengeRatings.map((rating) => (
              <option key={rating} value={rating}>
                CR {rating}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredMonsters.length > 0 ? (
        <ul className={styles.list}>
          {filteredMonsters.map((monster) => (
            <li key={monster.index}>
              <Link
                to={`/monsters/${monster.index}`}
                className={styles.item}
              >
                {monster.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyMessage}>
          No monsters found. Try changing your search or Challenge Rating.
        </p>
      )}
    </div>
  );
}

export default MonstersList;
