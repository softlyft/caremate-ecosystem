import { Link } from 'react-router-dom';

import { BRAND } from '@/lib/brand';
import { LEGAL_LINKS, PLAN_LINKS, PLATFORM_LAYERS, RESOURCE_LINKS } from '@/lib/platform';
import styles from './SiteFooter.module.css';

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { to: '/platform', label: 'Platform overview' },
      ...PLATFORM_LAYERS.map((layer) => ({ to: layer.path, label: layer.name })),
    ],
  },
  {
    title: 'Products',
    links: [
      { to: '/integration/patient-app', label: 'Patient app' },
      { to: '/integration/care-portal', label: 'Care Portal' },
      { to: '/integration/developer-api', label: 'Developer API' },
      { to: '/ehr', label: 'EHR' },
      { to: '/lab', label: 'Laboratory information system' },
      { to: '/open-source', label: 'Open source' },
    ],
  },
  {
    title: 'Explore',
    links: [
      ...RESOURCE_LINKS,
      { to: '/providers', label: 'For providers' },
      ...PLAN_LINKS,
      { to: '/patients', label: 'For patients' },
      { to: '/developers', label: 'For developers' },
      { to: '/payers', label: 'For payers' },
      { to: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: LEGAL_LINKS,
  },
];

/** Footer destinations should always open at the top of the page. */
function scrollPageToTop() {
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandBlock}>
          <img src="/caremate-splash-icon.png" alt="" width={40} height={40} className={styles.icon} />
          <div>
            <p className={styles.name}>{BRAND.name}</p>
            <p className={styles.tagline}>{BRAND.tagline}</p>
            <p className={styles.tagline}>
              Connecting people, providers, and digital health services.
            </p>
            <p className={styles.byline}>Built by SoftLyft</p>
          </div>
        </div>

        <nav className={styles.columns} aria-label="Footer">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className={styles.column}>
              <p className={styles.columnTitle}>{column.title}</p>
              <ul className={styles.links}>
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      onClick={() => {
                        // Covers same-route clicks (no remount) and primes cross-route navigations.
                        // ScrollToTop also resets after pathname changes.
                        scrollPageToTop();
                      }}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <p className={styles.copy}>© {year} SoftLyft. All rights reserved.</p>
      </div>
    </footer>
  );
}
