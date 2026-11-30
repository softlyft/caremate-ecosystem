import { Platform } from 'react-native';

import type { AdSlotId } from '@/domains/ads/types';
import { config } from '@/constants/env';

/** Google sample adaptive banner unit — safe for development only. */
export const ADMOB_TEST_BANNER_UNIT = 'ca-app-pub-3940256099942544/9214589741';

const SLOT_ENV_KEYS: Record<AdSlotId, keyof typeof config> = {
  'home.tips': 'admobBannerHomeTips',
  'home.feed': 'admobBannerHomeFeed',
  'learn.list': 'admobBannerLearnList',
  'learn.article_header': 'admobBannerLearnArticleHeader',
  'learn.article_footer': 'admobBannerLearnArticleFooter',
  'nearby.list': 'admobBannerNearbyList',
  'nearby.provider': 'admobBannerNearbyProvider',
  'pregnancy.timeline': 'admobBannerPregnancyTimeline',
  'pregnancy.footer': 'admobBannerPregnancyFooter',
  'period.week': 'admobBannerPeriodWeek',
  'period.footer': 'admobBannerPeriodFooter',
};

function readLiveBannerUnitId(slotId: AdSlotId): string | null {
  if (Platform.OS === 'ios') {
    const iosUnit = config.admobBannerUnitIos.trim();
    return iosUnit || null;
  }

  const key = SLOT_ENV_KEYS[slotId];
  const value = config[key];
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return null;
}

/**
 * Banner unit ID for a slot.
 * Metro (`__DEV__`) and non-production binaries (`main` TestFlight / sideload APK)
 * always use Google sample IDs unless `EXPO_PUBLIC_ADMOB_FORCE_LIVE=1` is set for
 * local isolation (native App ID must also be live via production prebuild).
 * Live units are used when `EXPO_PUBLIC_APP_ENV=production` outside `__DEV__`.
 */
export function getAdMobBannerUnitId(slotId: AdSlotId): string | null {
  const forceLive = config.admobForceLive;
  const useLiveUnits = forceLive || (!__DEV__ && config.isProductionAppEnv);

  if (!useLiveUnits) {
    return ADMOB_TEST_BANNER_UNIT;
  }

  return readLiveBannerUnitId(slotId);
}

/** True when local force-live isolation is enabled. */
export function isAdMobForceLive(): boolean {
  return config.admobForceLive;
}

/** Short unit suffix for on-device debug captions (never log full secrets in prod UI). */
export function formatAdMobUnitDebugLabel(unitId: string): string {
  const trimmed = unitId.trim();
  if (!trimmed) return '(empty)';
  const parts = trimmed.split('/');
  const tail = parts[parts.length - 1] || trimmed;
  return tail.length > 18 ? `…${tail.slice(-14)}` : tail;
}
