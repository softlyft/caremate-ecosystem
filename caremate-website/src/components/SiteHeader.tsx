import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { GetStartedDialog } from '@/components/GetStartedDialog';
import { BRAND } from '@/lib/brand';
import { pagesForLayer, PLATFORM_LAYERS, RESOURCE_LINKS } from '@/lib/platform';

import styles from './SiteHeader.module.css';

type Props = {
  tone?: 'hero' | 'light';
};

type MenuColumn = {
  title: string;
  to?: string;
  summary?: string;
  links: { to: string; label: string }[];
};

type Menu = {
  id: string;
  label: string;
  /** Wide menus open a multi-column panel under the whole navigation bar. */
  wide?: boolean;
  columns: MenuColumn[];
  footer?: { to: string; label: string };
};

const MENUS: Menu[] = [
  {
    id: 'platform',
    label: 'Platform',
    wide: true,
    columns: PLATFORM_LAYERS.map((layer) => ({
      title: layer.name,
      to: layer.path,
      summary: layer.summary,
      links: pagesForLayer(layer.id).map((page) => ({ to: page.path, label: page.name })),
    })),
    footer: { to: '/platform', label: 'Platform overview' },
  },
  {
    id: 'solutions',
    label: 'Solutions',
    wide: true,
    columns: [
      {
        title: 'Patients and families',
        to: '/patients',
        summary: 'Personal and family health in one app.',
        links: [
          { to: '/integration/patient-app', label: 'Patient app' },
          { to: '/pricing', label: 'App pricing' },
        ],
      },
      {
        title: 'Healthcare providers',
        to: '/providers',
        summary: 'Connected workflows for clinics, hospitals and laboratories.',
        links: [
          { to: '/integration/care-portal', label: 'Care Portal' },
          { to: '/ehr', label: 'EHR' },
          { to: '/lab', label: 'Laboratory information system' },
          { to: '/providers/pricing', label: 'Provider plans' },
        ],
      },
      {
        title: 'Payers and institutions',
        to: '/payers',
        summary: 'Partnerships for connected care and data exchange.',
        links: [{ to: '/payers/pricing', label: 'Payer plans' }],
      },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    columns: [{ title: 'Learn', links: RESOURCE_LINKS }],
  },
  {
    id: 'company',
    label: 'Company',
    columns: [
      { title: 'Get in touch', links: [{ to: '/contact', label: 'Contact' }] },
      {
        title: 'Trust',
        links: [
          { to: '/security', label: 'Security' },
          { to: '/privacy', label: 'Privacy' },
        ],
      },
    ],
  },
];

/** Menus render in this order; the Developers link sits between Solutions and Resources. */
const DEVELOPERS_AFTER = 'solutions';

export function SiteHeader({ tone = 'hero' }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const menuId = useId();
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setOpenMenu(null);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen && !openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setOpenMenu(null);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen, openMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${tone === 'light' ? styles.light : styles.hero} ${
        menuOpen ? styles.menuOpen : ''
      }`}
    >
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label={`${BRAND.name} home`}>
          <img
            src="/caremate-splash-icon.png"
            alt=""
            width={40}
            height={40}
            className={styles.icon}
          />
          <span className={styles.wordmark}>{BRAND.name}</span>
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className={styles.menuIcon} aria-hidden="true" />
        </button>

        <nav id={menuId} className={styles.nav} aria-label="Primary">
          {MENUS.map((menu) => {
            const panelId = `${menuId}-${menu.id}`;
            const expanded = openMenu === menu.id;
            return (
              <Fragment key={menu.id}>
                <div className={`${styles.menuWrap} ${menu.wide ? styles.menuWide : ''}`}>
                  <button
                    type="button"
                    className={styles.menuTrigger}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenMenu((current) => (current === menu.id ? null : menu.id))
                    }
                  >
                    {menu.label}
                    <svg className={styles.chevron} viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M2.5 4.5L6 8l3.5-3.5" />
                    </svg>
                  </button>
                  <div
                    id={panelId}
                    className={`${styles.panel} ${menu.wide ? styles.panelWide : styles.panelNarrow}`}
                    hidden={!expanded}
                  >
                    {menu.columns.map((column) => (
                      <div key={column.title} className={styles.column}>
                        {column.to ? (
                          <Link to={column.to} onClick={() => setMenuOpen(false)}>
                            {column.title}
                          </Link>
                        ) : (
                          <p>{column.title}</p>
                        )}
                        {column.summary ? <span>{column.summary}</span> : null}
                        <ul>
                          {column.links.map((link) => (
                            <li key={link.to}>
                              <Link to={link.to} onClick={() => setMenuOpen(false)}>
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {menu.footer ? (
                      <Link
                        to={menu.footer.to}
                        className={styles.panelFooter}
                        onClick={() => setMenuOpen(false)}
                      >
                        {menu.footer.label}
                      </Link>
                    ) : null}
                  </div>
                </div>
                {menu.id === DEVELOPERS_AFTER ? (
                  <NavLink
                    to="/developers"
                    className={({ isActive }) => (isActive ? styles.active : undefined)}
                    onClick={() => setMenuOpen(false)}
                  >
                    Developers
                  </NavLink>
                ) : null}
              </Fragment>
            );
          })}

          <Link
            to="/contact"
            className={styles.cta}
            onClick={(event) => {
              event.preventDefault();
              setMenuOpen(false);
              setOpenMenu(null);
              setStartOpen(true);
            }}
          >
            Get Started
          </Link>
        </nav>
      </div>

      <GetStartedDialog open={startOpen} onClose={() => setStartOpen(false)} />

      {menuOpen ? (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}
    </header>
  );
}
