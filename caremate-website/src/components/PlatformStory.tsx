import { Link } from 'react-router-dom';

import { StatusLabel } from '@/components/StatusLabel';
import { HOME_FAQ } from '@/lib/faq';
import { PLATFORM_LAYERS, homeProductCards } from '@/lib/platform';

import styles from './PlatformStory.module.css';

const PROBLEMS = [
  {
    title: 'For people',
    body: 'Health information is spread across facilities, documents, apps, and conversations.',
  },
  {
    title: 'For providers',
    body: 'Clinical workflows and records can remain fragmented across systems.',
  },
  {
    title: 'For builders',
    body: 'Developers and healthcare organisations often have to solve integration and interoperability from scratch.',
  },
];

const AUDIENCES = [
  {
    title: 'Patients and families',
    body: 'Organise personal and family health information, access useful health tools, and build a more continuous picture of health.',
    to: '/patients',
    cta: 'Explore the CareMate app',
  },
  {
    title: 'Healthcare providers',
    body: 'Explore connected digital workflows and healthcare information infrastructure for clinics, hospitals, and laboratories.',
    to: '/providers',
    cta: 'Explore provider solutions',
  },
  {
    title: 'Developers and digital health innovators',
    body: 'Build specialised services using approved CareMate APIs and standards-based capabilities.',
    to: '/developers',
    cta: 'Explore the Developer API',
  },
  {
    title: 'Payers and institutions',
    body: 'Explore opportunities to support connected healthcare services, data exchange, and institutional partnerships.',
    to: '/payers',
    cta: 'Partner with CareMate',
  },
];

export function PlatformStory() {
  const cards = homeProductCards();

  return (
    <>
      <section className={styles.section} aria-labelledby="problem-heading">
        <div className={styles.intro}>
          <p className={styles.eyebrow}>The gap</p>
          <h2 id="problem-heading">Healthcare information is everywhere. The experience is still disconnected.</h2>
        </div>
        <div className={styles.problemGrid}>
          {PROBLEMS.map((problem) => (
            <article key={problem.title} className={styles.problemCard}>
              <h3>{problem.title}</h3>
              <p>{problem.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="platform" className={styles.sectionAlt} aria-labelledby="layers-heading">
        <div className={styles.intro}>
          <p className={styles.eyebrow}>The CareMate approach</p>
          <h2 id="layers-heading">One connected ecosystem. Three platform layers.</h2>
          <p>
            CareMate brings together the experiences people use, the systems healthcare organisations
            rely on, and the intelligence that can emerge from connected health information.
          </p>
        </div>
        <div className={styles.layerGrid}>
          {PLATFORM_LAYERS.map((layer) => (
            <article key={layer.id} className={styles.layerCard}>
              <div className={styles.layerHead}>
                <h3>{layer.name}</h3>
                {layer.id === 'intelligence' ? <StatusLabel status="Planned" /> : null}
              </div>
              <p className={styles.layerSummary}>{layer.summary}</p>
              <p>{layer.detail}</p>
              <Link to={layer.path}>Explore {layer.name}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="products-heading">
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Products</p>
          <h2 id="products-heading">Built for the people and systems that make healthcare work.</h2>
        </div>
        <div className={styles.cardGrid}>
          {cards.map((product) => (
            <article key={product.path} className={styles.productCard}>
              <div className={styles.cardMeta}>
                <span>{product.eyebrow}</span>
                {product.status ? <StatusLabel status={product.status} /> : null}
              </div>
              <h3>{product.name}</h3>
              <p>{product.summary}</p>
              <Link to={product.path}>View {product.name}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.sectionAlt} aria-labelledby="audiences-heading">
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Who it is for</p>
          <h2 id="audiences-heading">One platform. Different ways to connect.</h2>
        </div>
        <div className={styles.audienceGrid}>
          {AUDIENCES.map((audience) => (
            <article key={audience.to} className={styles.productCard}>
              <h3>{audience.title}</h3>
              <p>{audience.body}</p>
              <Link to={audience.to}>{audience.cta}</Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function TrustSection() {
  return (
    <section className={styles.section} aria-labelledby="trust-heading">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Trust</p>
        <h2 id="trust-heading">Connected health requires trust.</h2>
        <p>
          Patient identity, consent, and permission decide what moves. Registered organisations get
          controlled access. Security, privacy, and audit are platform-wide responsibilities.
          CareMate does not sell identifiable patient data.
        </p>
        <p className={styles.linkRow}>
          <Link to="/security">Security</Link>
          <Link to="/privacy">Privacy</Link>
        </p>
      </div>
    </section>
  );
}

export function HomeFaq() {
  return (
    <section className={styles.sectionAlt} aria-labelledby="faq-heading">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Questions</p>
        <h2 id="faq-heading">About CareMate and the Personal Health Intelligence Network</h2>
      </div>
      <div className={styles.faqGrid}>
        {HOME_FAQ.map((item) => (
          <article key={item.question} className={styles.productCard}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
