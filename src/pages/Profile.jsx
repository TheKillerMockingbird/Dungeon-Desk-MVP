import { useAuth } from '../context/AuthContext';
import styles from './Profile.module.css';

function Profile() {
  const { user, logout } = useAuth();

  return (
    <div className={styles.page}>
      <h1>Your Profile</h1>
      <div className={styles.card}>
        <p><strong>Username:</strong> {user?.username}</p>
        <p className={styles.note}>
          This page is protected. Only logged-in users can see it.
        </p>
        <button onClick={logout} className={styles.logoutBtn}>
          Log Out
        </button>
      </div>
    </div>
  );
}

export default Profile;