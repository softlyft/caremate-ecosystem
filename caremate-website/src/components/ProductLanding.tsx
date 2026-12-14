import { Link } from 'react-router-dom';

import { StatusLabel } from '@/components/StatusLabel';
import type { LandingContent, LandingCta } from '@/lib/landing';

import styles from './ProductLanding.module.css';

function CtaLink({ cta, className }: { cta: LandingCta; className: string }) {
  return /^(mailto:|https?:)/.test(cta.to) ? (
    <a className={className} href={cta.to}>
      {cta.label}
    </a>
  ) : (
    <Link className={className} to={cta.to}>
      {cta.label}
    </Link>
  );
}

/** Card link: a plain anchor for mailto and external targets, a router link otherwise. */
function CardLink({ to }: { to: string }) {
  const external = /^(mailto:|https?:)/.test(to);
  return external ? (
    <a href={to}>
      {to.startsWith('mailto:')
        ? 'Get in touch'
        : to.startsWith('https://github.com/')
          ? 'View on GitHub'
          : 'Learn more'}
    </a>
  ) : (
    <Link to={to}>Learn more</Link>
  );
}

/** Three-up grids for multiples of three, four-up otherwise. */
const gridFor = (count: number, three: string, four: string) => (count % 3 === 0 ? three : four);

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function ProductLanding({ content }: { content: LandingContent }) {
  const id = slug(content.name);
  const { image, panel } = content;

  return (
    <main>
      <section className={styles.hero} aria-labelledby={`${id}-heading`}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <div className={styles.eyebrowRow}>
              <p className={styles.eyebrow}>
                {content.eyebrow}
                {content.status ? <StatusLabel status={content.status} /> : null}
              </p>
              <Link className={styles.layerTag} to={content.layer.to}>
                {content.layer.label}
              </Link>
            </div>
            <h1 id={`${id}-heading`} className={styles.headline}>
              {content.headline}
            </h1>
            <p className={styles.support}>{content.summary}</p>
            <ul className={styles.highlights}>
              {content.highlights.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  {item.text}
                </li>
              ))}
            </ul>
            <div className={styles.ctaGroup}>
              <CtaLink cta={content.primaryCta} className={styles.ctaPrimary} />
              <CtaLink cta={content.secondaryCta} className={styles.ctaSecondary} />
            </div>
          </div>

          <div className={`${styles.heroStage} ${image ? '' : styles.heroStagePanel}`}>
            {image ? (
              <figure
                className={`${styles.figure} ${image.height > image.width ? styles.figurePortrait : ''}`}
              >
                <picture>
                  <source srcSet={image.webp} type="image/webp" />
                  <img
                    src={image.jpg}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    className={styles.image}
                    fetchPriority="high"
                    decoding="async"
                  />
                </picture>
              </figure>
            ) : null}
            {!image && panel ? (
              <aside className={styles.panel} aria-labelledby={`${id}-panel-heading`}>
                <h2 id={`${id}-panel-heading`}>{panel.heading}</h2>
                <p>{panel.intro}</p>
                <ol>
                  {panel.steps.map((step) => (
                    <li key={step.title}>
                      <strong>{step.title}</strong>
                      <span>{step.text}</span>
                    </li>
                  ))}
                </ol>
              </aside>
            ) : null}
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby={`${id}-workflows-heading`}>
        <div className={styles.intro}>
          <p className={styles.sectionEyebrow}>{content.workflows.eyebrow}</p>
          <h2 id={`${id}-workflows-heading`}>{content.workflows.heading}</h2>
          <p>{content.workflows.intro}</p>
        </div>
        <div
          className={gridFor(content.workflows.items.length, styles.cardGrid, styles.cardGridFour)}
        >
          {content.workflows.items.map((item, index) => (
            <article key={item.title} className={styles.card}>
              <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
              <div className={styles.cardHead}>
                <h3>{item.title}</h3>
                {item.status ? <StatusLabel status={item.status} /> : null}
              </div>
              <p>{item.text}</p>
              {item.to ? <CardLink to={item.to} /> : null}
            </article>
          ))}
        </div>
      </section>

      {content.extra ? (
        <section className={styles.sectionAlt} aria-labelledby={`${id}-extra-heading`}>
          <div className={styles.intro}>
            <p className={styles.sectionEyebrow}>{content.extra.eyebrow}</p>
            <h2 id={`${id}-extra-heading`}>{content.extra.heading}</h2>
            <p>{content.extra.intro}</p>
          </div>
          <div
            className={gridFor(content.extra.items.length, styles.cardGrid, styles.cardGridFour)}
          >
            {content.extra.items.map((item) => (
              <article key={item.title} className={styles.card}>
                <div className={styles.cardHead}>
                  <h3>{item.title}</h3>
                  {item.status ? <StatusLabel status={item.status} /> : null}
                </div>
                <p>{item.text}</p>
                {item.to ? <CardLink to={item.to} /> : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section
        className={content.extra ? styles.section : styles.sectionAlt}
        aria-labelledby={`${id}-connected-heading`}
      >
        <div className={styles.intro}>
          <p className={styles.sectionEyebrow}>Connected</p>
          <h2 id={`${id}-connected-heading`}>{content.connections.heading}</h2>
          <p>{content.connections.intro}</p>
        </div>
        <div className={styles.cardGridFour}>
          {content.connections.items.map((item) => (
            <article key={item.title} className={styles.card}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <CardLink to={item.to} />
            </article>
          ))}
        </div>
      </section>

      <section
        className={content.extra ? styles.sectionAlt : styles.section}
        aria-labelledby={`${id}-principles-heading`}
      >
        <div className={styles.intro}>
          <p className={styles.sectionEyebrow}>Design</p>
          <h2 id={`${id}-principles-heading`}>{content.principles.heading}</h2>
        </div>
        <div
          className={gridFor(content.principles.items.length, styles.cardGrid, styles.cardGridFour)}
        >
          {content.principles.items.map((item) => (
            <article key={item.title} className={styles.card}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section
        className={content.extra ? styles.section : styles.sectionAlt}
        aria-labelledby={`${id}-faq-heading`}
      >
        <div className={styles.intro}>
          <p className={styles.sectionEyebrow}>Questions</p>
          <h2 id={`${id}-faq-heading`}>{content.faq.heading}</h2>
        </div>
        <div className={styles.faqGrid}>
          {content.faq.items.map((item) => (
            <article key={item.question} className={styles.card}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.closing} aria-labelledby={`${id}-cta-heading`}>
        <div className={styles.closingInner}>
          <h2 id={`${id}-cta-heading`}>{content.closing.heading}</h2>
          <p>{content.closing.text}</p>
          <div className={styles.ctaGroup}>
            <CtaLink cta={content.primaryCta} className={styles.ctaPrimaryDark} />
            <CtaLink cta={content.closing.secondary} className={styles.ctaSecondaryDark} />
          </div>
        </div>
      </section>
    </main>
  );
}
