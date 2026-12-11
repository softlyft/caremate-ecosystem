import styles from './PlatformInfographic.module.css';

const ALT =
  'CareMate connects patients and families, providers, laboratories, payers, and developers. ' +
  'Three layers sit beneath the CareMate platform. Integration holds the patient app, provider ' +
  'portal, developer API, and messaging. Interoperability holds the EHR, laboratory information ' +
  'system, interoperability gateway, and FHIR and SMART on FHIR. Intelligence holds health ' +
  'insights, population health, preventive health, and third-party health apps. A foundation of ' +
  'patient consent and privacy, security, audit and governance, and open standards supports every layer.';

export function PlatformInfographic() {
  return (
    <figure className={styles.figure}>
      <picture>
        <source srcSet="/caremate-platform.webp" type="image/webp" />
        <img
          src="/caremate-platform.jpg"
          alt={ALT}
          width={1536}
          height={1024}
          className={styles.image}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
    </figure>
  );
}
