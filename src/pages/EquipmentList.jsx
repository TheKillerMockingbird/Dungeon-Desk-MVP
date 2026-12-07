
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEquipment } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import styles from './EquipmentList.module.css';

function EquipmentList() {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadEquipment = () => {
    setLoading(true);
    setError(null);

    getEquipment()
      .then((data) => {
        setEquipment(data.results || []);
      })
      .catch((err) => {
        setError(err.message || 'Failed to load equipment');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadEquipment();
  }, []);

  const filteredEquipment = equipment.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={loadEquipment} />;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>Equipment</h1>
        <p>
          Showing {filteredEquipment.length} of {equipment.length} items
          from the SRD
        </p>
      </header>

      <div className={styles.searchContainer}>
        <label htmlFor="equipment-search">
          Search equipment by name
        </label>
        <input
          id="equipment-search"
          type="search"
          placeholder="Try Longsword, Shield, Backpack..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className={styles.searchInput}
        />
      </div>

      {filteredEquipment.length > 0 ? (
        <ul className={styles.list}>
          {filteredEquipment.map((item) => (
            <li key={item.index}>
              <Link
                to={`/equipment/${item.index}`}
                className={styles.item}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyMessage}>
          No equipment found matching "{searchTerm}".
        </p>
      )}
    </div>
  );
}

export default EquipmentList;
