import { Link } from 'react-router-dom';

import { ExistingHomeSections } from '@/components/HomeSections';
import { PlatformInfographic } from '@/components/PlatformInfographic';
import { HomeFaq, PlatformStory, TrustSection } from '@/components/PlatformStory';
import styles from './Welcome.module.css';

function HighlightIcon({ name }: { name: 'care' | 'data' | 'spark' }) {
  return (
    <span className={styles.highlightIcon} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {name === 'care' ? (
          <>
            <path d="M12 3.5l7 3v5.5c0 4.2-2.8 7-7 8.5-4.2-1.5-7-4.3-7-8.5V6.5l7-3z" />
            <path d="M9 12l2.2 2.2L15.2 10" />
          </>
        ) : null}
        {name === 'data' ? <path d="M12 4l8 4-8 4-8-4 8-4zM4 12l8 4 8-4M4 16l8 4 8-4" /> : null}
        {name === 'spark' ? (
          <path d="M11 3l1.6 5.4L18 10l-5.4 1.6L11 17l-1.6-5.4L4 10l5.4-1.6L11 3zM18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" />
        ) : null}
      </svg>
    </span>
  );
}

export function WelcomePage() {
  return (
    <main>
      <section className={styles.hero} aria-labelledby="welcome-heading">
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.heroEyebrow}>Healthcare Infrastructure for Africa</p>
            <h1 id="welcome-heading" className={styles.headline}>
              The Connected Healthcare Infrastructure
            </h1>
            <p className={styles.support}>
              A patient-centred platform that connects people, healthcare organisations and digital
              health services through Integration, Interoperability and Intelligence.
            </p>
            <ul className={styles.highlights}>
              <li>
                <HighlightIcon name="care" />
                <span className={styles.highlightText}>
                  <strong>Connected Care</strong>
                  Across the Ecosystem
                </span>
              </li>
              <li>
                <HighlightIcon name="data" />
                <span className={styles.highlightText}>
                  <strong>Interoperable</strong>
                  Health Information
                </span>
              </li>
              <li>
                <HighlightIcon name="spark" />
                <span className={styles.highlightText}>
                  <strong>Intelligent</strong>
                  Health Experiences
                </span>
              </li>
            </ul>
            <div className={styles.ctaGroup}>
              <Link className={styles.ctaPrimary} to="/platform">
                Explore the Platform
                <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.ctaIcon}>
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link className={styles.ctaSecondary} to="/developers">
                <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.ctaIcon}>
                  <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 5l-4 14" />
                </svg>
                Build on CareMate
              </Link>
            </div>
          </div>

          <div className={styles.heroStage}>
            <PlatformInfographic />
          </div>
        </div>
      </section>

      <PlatformStory />
      <ExistingHomeSections beforeClosing={
          <>
            <TrustSection />
            <HomeFaq />
          </>
        } />
    </main>
  );
}
