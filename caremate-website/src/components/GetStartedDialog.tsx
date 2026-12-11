import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import styles from './GetStartedDialog.module.css';

type Props = {
  open: boolean;
  onClose: () => void;
};

const CHOICES = [
  {
    to: '/integration/patient-app',
    title: "I'm a patient",
    text: 'Keep your health information, family and emergency details in the CareMate app.',
    action: 'Go to the patient app',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
      </svg>
    ),
  },
  {
    to: '/integration/care-portal',
    title: "I'm an organisation",
    text: 'Providers, payers, startups and other organisations that connect with patients or build on CareMate.',
    action: 'Go to Care Portal',
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20V8l8-4 8 4v12" />
        <path d="M12 9v6M9 12h6" />
        <path d="M3 20h18" />
      </svg>
    ),
  },
] as const;

export function GetStartedDialog({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="get-started-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.body}>
        <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <h2 id="get-started-title">How will you use CareMate?</h2>
        <p className={styles.lead}>Choose the option that fits you and we will take you to the right place.</p>
        <div className={styles.choices}>
          {CHOICES.map((choice) => (
            <Link key={choice.to} to={choice.to} className={styles.choice} onClick={onClose}>
              <span className={styles.icon}>{choice.icon}</span>
              <span className={styles.title}>{choice.title}</span>
              <span className={styles.text}>{choice.text}</span>
              <span className={styles.action}>{choice.action}</span>
            </Link>
          ))}
        </div>
      </div>
    </dialog>
  );
}
