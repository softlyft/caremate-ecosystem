import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { FloatingToast } from '@/components/ui/FloatingToast';
import { AppText } from '@/components/ui/AppText';
import { config } from '@/constants/env';
import { formatAdMobUnitDebugLabel, isAdMobForceLive } from '@/domains/ads/admob-config';
import { getAdMobRequestOptions, shouldReloadBannerOnForeground } from '@/domains/ads/consent';
import {
  trackAdMobClick,
  trackAdMobImpression,
  trackAdMobLoadError,
  trackAdMobRequest,
} from '@/domains/ads/resolver';
import type { AdSlotId } from '@/domains/ads/types';
import { useCurrentUserId, useIsGuest } from '@/hooks/use-current-user-id';
import { fontFamily, palette, spacing } from '@/theme';

type AdMobBannerProps = {
  slotId: AdSlotId;
  unitId: string;
};

type BannerModule = typeof import('react-native-google-mobile-ads');

function formatDebugError(error: unknown): string {
  if (error == null) return 'unknown';
  if (typeof error === 'string') return error.slice(0, 120);
  if (error instanceof Error) return error.message.slice(0, 120);
  if (typeof error === 'object') {
    const record = error as { message?: unknown; code?: unknown };
    const parts = [record.code, record.message]
      .filter((part) => part != null && String(part).length > 0)
      .map((part) => String(part));
    if (parts.length > 0) return parts.join(' · ').slice(0, 120);
  }
  return String(error).slice(0, 120);
}

function shouldShowAdMobDebugUi(): boolean {
  return __DEV__ || isAdMobForceLive() || config.admobDebugToast;
}

export function AdMobBanner({ slotId, unitId }: AdMobBannerProps) {
  const userId = useCurrentUserId();
  const isGuest = useIsGuest();
  const eventUserId = isGuest ? null : userId;
  const forceLive = isAdMobForceLive();
  const showDebugUi = shouldShowAdMobDebugUi();
  const tracked = useRef(false);
  const requestedKey = useRef<string | null>(null);
  const toastShown = useRef(false);
  const [adsModule, setAdsModule] = useState<BannerModule | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [bannerWidth, setBannerWidth] = useState(0);
  const [debugStatus, setDebugStatus] = useState<string>(
    forceLive ? `requesting · ${formatAdMobUnitDebugLabel(unitId)}` : '',
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hideToast = useCallback(() => setToastMessage(null), []);

  const reportFailure = useCallback(
    (error: unknown, kind: 'module_error' | 'load_error') => {
      const detail = formatDebugError(error);
      setFailed(true);
      if (forceLive) {
        setDebugStatus(`${kind} · ${detail}`);
      }
      if (showDebugUi && !toastShown.current) {
        toastShown.current = true;
        setToastMessage(`${slotId}: ${detail}`);
      }
      void trackAdMobLoadError({
        userId: eventUserId,
        slotId,
        unitId,
        error,
      });
    },
    [eventUserId, forceLive, showDebugUi, slotId, unitId],
  );

  useEffect(() => {
    let active = true;
    void import('react-native-google-mobile-ads')
      .then((mod) => {
        if (active) setAdsModule(mod);
      })
      .catch((error) => {
        if (active) reportFailure(error, 'module_error');
      });
    return () => {
      active = false;
    };
  }, [reportFailure]);

  useEffect(() => {
    if (!adsModule || !shouldReloadBannerOnForeground()) {
      return;
    }
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        tracked.current = false;
        requestedKey.current = null;
        toastShown.current = false;
        setFailed(false);
        setLoaded(false);
        if (forceLive) {
          setDebugStatus(`requesting · ${formatAdMobUnitDebugLabel(unitId)}`);
        }
        setReloadKey((key) => key + 1);
      }
    });
    return () => sub.remove();
  }, [adsModule, forceLive, unitId]);

  useEffect(() => {
    if (failed || !adsModule || bannerWidth <= 0) {
      return;
    }
    const key = `${reloadKey}:${unitId}:${bannerWidth}`;
    if (requestedKey.current === key) {
      return;
    }
    requestedKey.current = key;
    if (forceLive) {
      setDebugStatus(`request · ${formatAdMobUnitDebugLabel(unitId)}`);
    }
    void trackAdMobRequest({
      userId: eventUserId,
      slotId,
      unitId,
    });
  }, [adsModule, bannerWidth, eventUserId, failed, forceLive, reloadKey, slotId, unitId]);

  const onLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.floor(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== bannerWidth) {
      setBannerWidth(nextWidth);
    }
  };

  const onAdLoaded = () => {
    setLoaded(true);
    if (forceLive) {
      setDebugStatus(`loaded · ${formatAdMobUnitDebugLabel(unitId)}`);
    }
    if (tracked.current) return;
    tracked.current = true;
    void trackAdMobImpression({
      userId: eventUserId,
      slotId,
      unitId,
    });
  };

  const onAdOpened = () => {
    void trackAdMobClick({
      userId: eventUserId,
      slotId,
      unitId,
    });
  };

  const toast = toastMessage ? (
    <View style={styles.toastAnchor} pointerEvents="box-none">
      <FloatingToast title="AdMob load failed" message={toastMessage} onHide={hideToast} />
    </View>
  ) : null;

  if (failed || !adsModule) {
    if (forceLive && debugStatus) {
      return (
        <View style={styles.debugOnly} accessibilityLabel={`AdMob debug ${slotId}`}>
          <AppText variant="caption" style={styles.debugText}>
            AdMob [{slotId}] {debugStatus}
          </AppText>
          {toast}
        </View>
      );
    }
    return toast;
  }

  const { BannerAd, BannerAdSize } = adsModule;

  return (
    <View style={styles.wrap}>
      <View
        onLayout={onLayout}
        style={[styles.container, loaded ? null : styles.collapsed]}
        accessibilityRole="image"
        accessibilityLabel="Advertisement"
      >
        {bannerWidth > 0 ? (
          <BannerAd
            key={`${reloadKey}-${bannerWidth}`}
            unitId={unitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            width={bannerWidth}
            requestOptions={getAdMobRequestOptions()}
            onAdLoaded={onAdLoaded}
            onAdFailedToLoad={(error) => reportFailure(error, 'load_error')}
            onAdOpened={onAdOpened}
          />
        ) : null}
      </View>
      {forceLive ? (
        <AppText variant="caption" style={styles.debugText}>
          AdMob [{slotId}] {debugStatus}
        </AppText>
      ) : null}
      {toast}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    gap: spacing.xs,
  },
  // Stretch to the same inset width as catalog ad cards (parent already applies screen padding).
  container: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  collapsed: {
    height: 0,
    opacity: 0,
    overflow: 'hidden',
  },
  debugOnly: {
    alignSelf: 'stretch',
    paddingVertical: spacing.xs,
  },
  debugText: {
    color: palette.textSecondary,
    fontFamily: fontFamily.regular,
    fontSize: 11,
  },
  toastAnchor: {
    marginTop: spacing.xs,
  },
});
