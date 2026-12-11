import { Link } from 'react-router-dom';

import { AppPhone } from '@/components/AppPhone';
import { PatientHomeSections, ProviderHomeSection } from '@/components/HomeSections';
import { StatusLabel } from '@/components/StatusLabel';
import { PLATFORM_LAYERS, type PlatformPage as PlatformPageData } from '@/lib/platform';

import styles from './PlatformPage.module.css';

function layerName(page: PlatformPageData): string | null {
  const layer = PLATFORM_LAYERS.find((item) => item.id === page.layer);
  return layer?.name ?? null;
}

export function PlatformPage({ page }: { page: PlatformPageData }) {
  const layer = layerName(page);
  return (
    <main className={styles.main}>
      <header className={`${styles.hero} ${page.visual ? styles.heroSplit : ''}`}>
        <div className={styles.heroCopy}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            {layer && page.path !== `/${page.layer}` ? (
              <>
                <span aria-hidden="true">/</span>
                <Link to={`/${page.layer}`}>{layer}</Link>
              </>
            ) : null}
            <span aria-hidden="true">/</span>
            <span aria-current="page">{page.name}</span>
          </nav>
          <p className={styles.eyebrow}>{page.eyebrow}</p>
          <div className={styles.titleRow}>
            <h1>{page.headline}</h1>
            {page.status ? <StatusLabel status={page.status} /> : null}
          </div>
          <p className={styles.summary}>{page.summary}</p>
          {page.audience ? <p className={styles.audience}>For {page.audience}</p> : null}
          {page.links.length > 0 ? (
            <div className={styles.actions}>
              {page.links.map((link, index) =>
                link.to.startsWith('mailto:') || link.to.startsWith('http') ? (
                  <a key={link.to} className={styles.secondary} href={link.to}>
                    {link.label}
                  </a>
                ) : (
                  <Link key={link.to} className={index === 0 ? styles.primary : styles.secondary} to={link.to}>
                    {link.label}
                  </Link>
                ),
              )}
            </div>
          ) : null}
        </div>
        {page.visual === 'app' ? (
          <div className={styles.visual}>
            <AppPhone />
          </div>
        ) : null}
      </header>

      <div className={styles.copy}>
        {page.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {page.embed === 'patient' ? <PatientHomeSections /> : null}
      {page.embed === 'provider' ? <ProviderHomeSection /> : null}
    </main>
  );
}
