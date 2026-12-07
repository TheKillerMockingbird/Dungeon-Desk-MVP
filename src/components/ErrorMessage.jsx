
import styles from './ErrorMessage.module.css';

function ErrorMessage({ message, onRetry }) {
  const errorMessage =
    typeof message === 'string' && message.trim()
      ? message
      : 'Something went wrong.';

  const canRetry = typeof onRetry === 'function';

  return (
    <div className={styles.error} role="alert">
      <p>{errorMessage}</p>

      {canRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={styles.retryBtn}
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
