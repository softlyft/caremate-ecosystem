/** Shared shape for dedicated product landing pages (EHR, LIS). */
import type { ProductStatus } from '@/lib/platform';

export interface LandingItem {
  title: string;
  text: string;
  /** Link target. Cards with a target show a "Learn more" link. */
  to?: string;
  /** Delivery status, shown only where it matters (for example planned work). */
  status?: ProductStatus;
}

export interface LandingLink extends LandingItem {
  to: string;
}

export interface LandingCta {
  label: string;
  to: string;
}

export interface LandingFaq {
  question: string;
  answer: string;
}

export interface LandingContent {
  /** Route path, for example `/ehr`. */
  path: string;
  /** Short product name used in labels and headings, for example `CareMate EHR`. */
  name: string;
  eyebrow: string;
  headline: string;
  summary: string;
  /** Primary call to action; `mailto:` targets render as plain links. */
  primaryCta: LandingCta;
  /** Status shown beside the eyebrow, for layers that are not yet available. */
  status?: ProductStatus;
  /** Platform layer the product belongs to, shown beside the eyebrow. */
  layer: LandingCta;
  secondaryCta: LandingCta;
  /** Hero artwork. Pages without artwork use `panel` instead. */
  image?: { webp: string; jpg: string; width: number; height: number; alt: string };
  /** Hero panel shown in place of artwork: an ordered list of checks or steps. */
  panel?: { heading: string; intro: string; steps: readonly LandingItem[] };
  highlights: readonly LandingItem[];
  workflows: { eyebrow: string; heading: string; intro: string; items: readonly LandingItem[] };
  /** Optional second card section after the workflows. */
  extra?: { eyebrow: string; heading: string; intro: string; items: readonly LandingItem[] };
  connections: { heading: string; intro: string; items: readonly LandingLink[] };
  principles: { heading: string; items: readonly LandingItem[] };
  faq: { heading: string; items: readonly LandingFaq[] };
  closing: { heading: string; text: string; secondary: LandingCta };
}
