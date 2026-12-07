
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import styles from './Profile.module.css';

function Profile() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');

  const handleLogout = async () => {
    setError('');

    try {
      const result = await logout();

      if (!result.success) {
        setError(result.message);
      }
    } catch {
      setError('Unable to log out. Please try again.');
    }
  };

  return (
    <div className={styles.page}>
      <h1>Your Profile</h1>

      <div className={styles.card}>
        <p>
          <strong>Username:</strong> {user?.username || 'Not set'}
        </p>

        <p>
          <strong>Email:</strong> {user?.email}
        </p>

        <p className={styles.note}>
          This page is protected. Only logged-in users can see it.
        </p>

        {error && <p role="alert">{error}</p>}

        <button
          onClick={handleLogout}
          className={styles.logoutBtn}
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

export default Profile;
