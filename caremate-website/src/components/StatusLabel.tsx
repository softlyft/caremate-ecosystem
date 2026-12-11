import type { ProductStatus } from '@/lib/platform';

import styles from './StatusLabel.module.css';

const STATUS_CLASS: Record<ProductStatus, string> = {
  Live: styles.live,
  Beta: styles.beta,
  Tested: styles.tested,
  Planned: styles.planned,
  'In development': styles.planned,
};

export function StatusLabel({ status }: { status: ProductStatus }) {
  return <span className={`${styles.label} ${STATUS_CLASS[status]}`}>{status}</span>;
}
