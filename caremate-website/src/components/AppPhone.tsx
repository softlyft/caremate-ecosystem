import styles from './AppPhone.module.css';

export function AppPhone() {
  return (
    <div className={styles.phone}>
      <div className={styles.bezel}>
        <img
          src="/caremate-homepage.png"
          alt="CareMate app home screen with emergency profile, nearby care, health articles, and medication reminders."
          width={390}
          height={844}
          className={styles.screen}
        />
      </div>
    </div>
  );
}
