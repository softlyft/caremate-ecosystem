import { useQueryClient } from '@tanstack/react-query';
import { router, useNavigation } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alert } from '@/components/ui/AppDialogHost';

import { AppText } from '@/components/ui/AppText';
import { Button, DetailRow, FormActions } from '@/components/ui/form-controls';
import { Screen } from '@/components/ui/screen-states';
import { QUERY_KEYS } from '@/constants/config';
import { maxChildrenForTier } from '@/domains/billing/entitlements';
import { familyRepository, useFamilySetupStore } from '@/domains/family';
import { useTranslation } from '@/domains/localization';
import { trackFamilyMemberAdded } from '@/lib/monitoring/product-analytics';
import { profileRepository } from '@/domains/profile/repository';
import { usePremiumTier } from '@/hooks/use-premium-state';
import { useCurrentUserId } from '@/hooks/use-current-user-id';
import { layoutSpacing, palette, radius, spacing } from '@/theme';

export default function FamilyReviewScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const userId = useCurrentUserId();
  const queryClient = useQueryClient();
  const tier = usePremiumTier();
  const children = useFamilySetupStore((s) => s.children);
  const childCount = useFamilySetupStore((s) => s.childCount);
  const reset = useFamilySetupStore((s) => s.reset);
  const [saving, setSaving] = useState(false);
  const [savedNames, setSavedNames] = useState<string[] | null>(null);
  const leavingRef = useRef(false);

  const draftChildren = children.slice(0, childCount);

  function exitToFamily() {
    if (leavingRef.current) return;
    leavingRef.current = true;
    router.dismissTo('/(app)/family');
  }

  useEffect(() => {
    if (!savedNames) return;
    return navigation.addListener('beforeRemove', (event) => {
      if (leavingRef.current) return;
      if (event.data.action.type !== 'GO_BACK') return;
      event.preventDefault();
      exitToFamily();
    });
  }, [navigation, savedNames]);

  async function saveFamily() {
    if (draftChildren.length > maxChildrenForTier(tier)) {
      const limitMessage =
        tier === 'family'
          ? t('family.childLimitMessageFamily')
          : tier === 'personal'
            ? t('family.childLimitMessageStandard')
            : t('family.childLimitMessageFree');
      void alert(t('family.childLimitTitle'), limitMessage);
      return;
    }
    setSaving(true);
    try {
      const profile = await profileRepository.findByUserId(userId);
      const names = draftChildren.map((child) => child.fullName);
      await familyRepository.createHouseholdWithChildren({
        userId,
        selfFullName:
          profile?.fullName || profile?.email?.split('@')[0] || t('family.defaultParentLabel'),
        children: draftChildren,
      });
      draftChildren.forEach(() => {
        trackFamilyMemberAdded();
      });
      reset();
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.familyHousehold });
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.familyMembers });
      setSavedNames(names);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('family.review.setupFailedMessage');
      void alert(t('family.review.setupFailed'), message);
    } finally {
      setSaving(false);
    }
  }

  const savedMessage =
    savedNames == null
      ? ''
      : savedNames.length === 0
        ? t('family.review.savedEmpty')
        : savedNames.length === 1
          ? t('family.review.savedOne', { name: savedNames[0] })
          : t('family.review.savedMany');

  return (
    <Screen padded={false} tone="background">
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {savedNames ? (
          <>
            <AppText variant="sectionTitle">{t('family.review.savedTitle')}</AppText>
            <AppText variant="subtitle">{savedMessage}</AppText>
            <View style={styles.card}>
              <FormActions style={styles.actions}>
                <Button label={t('common.done')} onPress={exitToFamily} />
              </FormActions>
            </View>
          </>
        ) : (
          <>
            <AppText variant="sectionTitle">{t('family.review.heading')}</AppText>
            <AppText variant="subtitle">{t('family.review.subtitle')}</AppText>

            <View style={styles.card}>
              {draftChildren.length === 0 ? (
                <AppText variant="body">{t('family.review.empty')}</AppText>
              ) : (
                draftChildren.map((child, index) => (
                  <DetailRow
                    key={`${child.fullName}-${index}`}
                    label={`${index + 1}. ${child.fullName}`}
                  >
                    <AppText variant="caption" style={styles.muted}>
                      {t('family.review.childMeta', {
                        dob: child.dateOfBirth,
                        gender: child.gender,
                      })}
                    </AppText>
                  </DetailRow>
                ))
              )}
              <FormActions style={styles.actions}>
                <Button
                  label={saving ? t('common.saving') : t('family.review.create')}
                  disabled={saving}
                  onPress={saveFamily}
                />
                <Button
                  label={t('family.review.back')}
                  variant="secondary"
                  disabled={saving}
                  onPress={() => router.back()}
                />
              </FormActions>
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: layoutSpacing.screenHorizontal,
    gap: spacing.md,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.divider,
    padding: layoutSpacing.cardPadding,
    gap: spacing.sm,
  },
  actions: {
    marginTop: spacing.sm,
  },
  muted: {
    color: palette.textSecondary,
  },
});
