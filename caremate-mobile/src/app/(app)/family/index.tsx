import { useQuery, useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { Baby, Copy, Link2, Share2, UserPlus, Users } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alert } from '@/components/ui/AppDialogHost';

import { AnimatedSection } from '@/components/motion/AnimatedSection';
import { LinearGradientFill } from '@/components/motion/LinearGradientFill';
import { AppText } from '@/components/ui/AppText';
import { Button, ChoiceChip, FormField, Input } from '@/components/ui/form-controls';
import { ErrorState, LoadingState, Screen } from '@/components/ui/screen-states';
import { QUERY_KEYS } from '@/constants/config';
import {
  FAMILY_GENDERS,
  FAMILY_INVITE_RELATIONSHIPS,
  buildSpouseInviteMessage,
  familyConnectionErrorKey,
  familyConnectionService,
  familyRepository,
  isFamilyInviteRelationship,
  isFamilySelfInvite,
  validateChildNameAndDob,
} from '@/domains/family';
import type {
  FamilyInviteRelationship,
  FamilyLookupUser,
  FamilyMemberGender,
} from '@/domains/family/types';
import {
  FAMILY_ADULT_INVITE_LIMIT,
  canConnectSpouse,
  canInviteFamilyMember,
  familyAdultInviteSeatsRemaining,
} from '@/domains/billing/entitlements';
import { canAddChildForRole } from '@/domains/family/visible-children';
import { useTranslation } from '@/domains/localization';
import { UpgradePrompt } from '@/features/premium/UpgradePrompt';
import { profileRepository } from '@/domains/profile/repository';
import { usePremiumTier } from '@/hooks/use-premium-state';
import { useCurrentUserId, useIsGuest } from '@/hooks/use-current-user-id';
import {
  MiniAppKeyboardContext,
  useScheduleFocusedInputScroll,
} from '@/hooks/use-keyboard-aware-scroll';
import { MonthCalendarGrid, MonthCalendarNavigator } from '@/mini-apps/_kit';
import { parseDateKey, toDateKey } from '@/mini-apps/_kit/date-utils';
import { trackFamilyMemberAdded } from '@/lib/monitoring/product-analytics';
import { useFamilyOpened } from '@/lib/monitoring/use-product-analytics';
import { fontFamily, layoutSpacing, palette, radius, shadow, spacing } from '@/theme';

const ACCENT = palette.brandBlue;
const SOFT = palette.brandBlueLight;
const SOFT_END = '#EFF6FF';
const TITLE = palette.brandBlue;
const FAMILY_HEADER_HEIGHT = 56;

function formatDob(value: string | null): string {
  if (!value) return '—';
  return value;
}

function formatDobLabel(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function initialAddChildDobMonth(): Date {
  const today = new Date();
  return new Date(today.getFullYear() - 3, today.getMonth(), 1);
}

export default function FamilyHubScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  useFamilyOpened();
  const userId = useCurrentUserId();
  const isGuest = useIsGuest();
  const tier = usePremiumTier();
  const queryClient = useQueryClient();
  const scrollRef = useRef<ScrollView>(null);
  const scrollYRef = useRef(0);
  const keyboardTopRef = useRef(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const keyboardApi = useScheduleFocusedInputScroll(scrollRef, scrollYRef, keyboardTopRef);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      keyboardTopRef.current = event.endCoordinates.screenY;
      setKeyboardHeight(event.endCoordinates.height);
      keyboardApi.scheduleScrollIntoView();
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      keyboardTopRef.current = 0;
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardApi]);

  const householdQuery = useQuery({
    queryKey: [...QUERY_KEYS.familyHousehold, userId],
    queryFn: () => familyRepository.findHouseholdForUser(userId),
    enabled: !isGuest,
  });

  const householdId = householdQuery.data?.id;

  const membersQuery = useQuery({
    queryKey: [...QUERY_KEYS.familyMembers, householdId],
    queryFn: () => familyRepository.listMembers(householdId!),
    enabled: Boolean(householdId),
  });

  const childrenQuery = useQuery({
    queryKey: [...QUERY_KEYS.familyMembers, userId, 'accessible-children', tier],
    queryFn: () => familyRepository.listVisibleAccessibleChildren(userId, tier),
    enabled: !isGuest,
  });

  const writableHouseholdIdsQuery = useQuery({
    queryKey: [...QUERY_KEYS.familyMembers, userId, 'writable-households'],
    queryFn: () => familyRepository.listWritableHouseholdIds(userId),
    enabled: !isGuest,
  });

  const requestsQuery = useQuery({
    queryKey: [...QUERY_KEYS.familyRequests, userId],
    queryFn: async () => {
      // Family hub used to read SQLite only — invitees with a push/inbox card saw no
      // Accept UI until they opened Review requests (which already pulls remote).
      await familyRepository.pullFromRemote(userId);
      return familyRepository.listIncomingRequests(userId);
    },
    enabled: !isGuest,
  });

  const pendingOutgoingQuery = useQuery({
    queryKey: [...QUERY_KEYS.familyRequests, 'outgoing', householdId],
    queryFn: () => familyRepository.listPendingRequestsForHousehold(householdId!),
    enabled: Boolean(householdId),
  });

  const takenRelationships = useMemo(() => {
    const taken = new Set<FamilyInviteRelationship>();
    for (const member of membersQuery.data ?? []) {
      if (member.kind === 'spouse' && isFamilyInviteRelationship(member.relationship)) {
        taken.add(member.relationship);
      }
    }
    for (const invite of pendingOutgoingQuery.data ?? []) {
      if (isFamilyInviteRelationship(invite.relationship)) {
        taken.add(invite.relationship);
      }
    }
    return taken;
  }, [membersQuery.data, pendingOutgoingQuery.data]);

  const [lookup, setLookup] = useState('');
  const [relationship, setRelationship] = useState<FamilyInviteRelationship | null>(null);
  const [relationshipError, setRelationshipError] = useState<string | null>(null);
  const [matched, setMatched] = useState<FamilyLookupUser | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);

  const [childName, setChildName] = useState('');
  const [savedChildName, setSavedChildName] = useState<string | null>(null);
  const [childDob, setChildDob] = useState('');
  const [childDobMonthRef, setChildDobMonthRef] = useState(initialAddChildDobMonth);
  const [childGender, setChildGender] = useState<FamilyMemberGender>('prefer_not_to_say');
  const todayKey = useMemo(() => toDateKey(new Date()), []);
  const currentYear = useMemo(() => new Date().getFullYear(), []);

  const profileQuery = useQuery({
    queryKey: [...QUERY_KEYS.profile, userId],
    queryFn: () => profileRepository.findByUserId(userId),
    enabled: !isGuest,
  });

  // Heal adult member name snapshots left behind by older profile renames.
  useEffect(() => {
    const profileName = profileQuery.data?.fullName?.trim();
    if (!profileName || isGuest) {
      return;
    }
    const mine = (membersQuery.data ?? []).find(
      (member) => member.linkedUserId === userId && member.kind !== 'child',
    );
    if (!mine || mine.fullName.trim() === profileName) {
      return;
    }
    let cancelled = false;
    void familyRepository.syncLinkedAdultFullName(userId, profileName).then((updated) => {
      if (!cancelled && updated > 0) {
        void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.familyMembers });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isGuest, membersQuery.data, profileQuery.data?.fullName, queryClient, userId]);

  const outsideInviteMessage = useMemo(() => {
    const fromName = profileQuery.data?.fullName?.trim() || t('family.defaultParentName');
    const relationshipLabel = relationship ? t(`family.relationships.${relationship}`) : undefined;
    return buildSpouseInviteMessage({ fromName, relationshipLabel }).message;
  }, [profileQuery.data?.fullName, relationship, t]);

  async function refreshAll() {
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.familyHousehold });
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.familyMembers });
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.familyRequests });
  }

  async function handleLookup() {
    setBusy(true);
    setMatched(null);
    setNotFound(false);
    setInviteCopied(false);
    try {
      const profile = profileQuery.data ?? (await profileRepository.findByUserId(userId));
      if (
        isFamilySelfInvite({
          fromUserId: userId,
          lookupQuery: lookup,
          ownEmail: profile?.email,
          ownPhone: profile?.phone,
        })
      ) {
        void alert(t('family.connectionFailed'), t('family.cannotInviteSelf'));
        return;
      }

      const user = await familyConnectionService.lookupUser(lookup);
      if (user) {
        if (
          isFamilySelfInvite({
            fromUserId: userId,
            matchedUser: user,
          })
        ) {
          void alert(t('family.connectionFailed'), t('family.cannotInviteSelf'));
          return;
        }
        setMatched(user);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : t('family.lookupFailedMessage');
      void alert(t('family.lookupFailed'), message);
    } finally {
      setBusy(false);
    }
  }

  async function handleConnect() {
    if (!householdId || !matched) return;
    if (!canConnectSpouse(tier)) {
      void alert(t('family.spousePremiumTitle'), t('family.spousePremiumMessage'));
      return;
    }
    const invitedCount = (membersQuery.data ?? []).filter((m) => m.kind === 'spouse').length;
    const pendingCount = pendingOutgoingQuery.data?.length ?? 0;
    if (!canInviteFamilyMember(tier, invitedCount + pendingCount)) {
      void alert(t('family.spousePremiumTitle'), t('family.inviteSeatsFull'));
      return;
    }
    if (!relationship) {
      void alert(t('family.connectionFailed'), t('family.relationshipRequired'));
      return;
    }
    if (takenRelationships.has(relationship)) {
      void alert(t('family.connectionFailed'), t('family.relationshipUsed'));
      return;
    }
    if (
      isFamilySelfInvite({
        fromUserId: userId,
        matchedUser: matched,
        lookupQuery: lookup,
        ownEmail: profileQuery.data?.email,
        ownPhone: profileQuery.data?.phone,
      })
    ) {
      void alert(t('family.connectionFailed'), t('family.cannotInviteSelf'));
      return;
    }
    setBusy(true);
    try {
      const profile = await profileRepository.findByUserId(userId);
      await familyConnectionService.requestConnection({
        householdId,
        fromUserId: userId,
        fromName: profile?.fullName ?? t('family.defaultParentName'),
        emailOrPhone: lookup,
        relationship,
        matchedUser: matched,
      });
      void alert(t('family.requestSent'), t('family.requestSentMessage'));
      setMatched(null);
      setLookup('');
      setRelationship(null);
      await refreshAll();
    } catch (error) {
      void alert(t('family.connectionFailed'), t(familyConnectionErrorKey(error)));
    } finally {
      setBusy(false);
    }
  }

  async function handleRemoveMember(memberId: string) {
    void alert(t('family.removeMemberTitle'), t('family.removeMemberMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('family.removeMember'),
        style: 'destructive',
        onPress: () => {
          void (async () => {
            setBusy(true);
            try {
              await familyConnectionService.removeAdultMember({ memberId, userId });
              await refreshAll();
            } catch (error) {
              const message =
                error instanceof Error ? error.message : t('family.removeMemberFailed');
              void alert(t('family.removeMemberFailed'), message);
            } finally {
              setBusy(false);
            }
          })();
        },
      },
    ]);
  }

  async function handleCancelInvite(requestId: string) {
    setBusy(true);
    try {
      await familyConnectionService.cancelRequest({ requestId, userId });
      await refreshAll();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('family.cancelInviteFailed');
      void alert(t('family.cancelInviteFailed'), message);
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyInvite() {
    await Clipboard.setStringAsync(outsideInviteMessage);
    setInviteCopied(true);
  }

  async function handleShareInvite() {
    await Share.share({ message: outsideInviteMessage });
  }

  async function handleAddChild() {
    if (!householdId) return;
    const owner = householdQuery.data?.createdByUserId === userId;
    if (
      !canAddChildForRole({
        tier,
        currentVisibleOrFederatedCount: childrenQuery.data?.length ?? 0,
        isFamilyPlanOwner: owner,
      })
    ) {
      const limitMessage =
        tier === 'family' && !owner
          ? t('family.childLimitMessageFamilyInvitee')
          : tier === 'family'
            ? t('family.childLimitMessageFamily')
            : tier === 'personal'
              ? t('family.childLimitMessageStandard')
              : t('family.childLimitMessageFree');
      void alert(t('family.childLimitTitle'), limitMessage);
      return;
    }
    const validated = validateChildNameAndDob(childName, childDob);
    if (!validated.ok) {
      const message =
        validated.reason === 'name'
          ? t('family.child.nameRequired')
          : validated.reason === 'dobFormat'
            ? t('family.child.dobFormat')
            : t('family.child.dobInvalid');
      void alert(t('family.missingDetails'), message);
      return;
    }
    setBusy(true);
    try {
      // Family Premium adds always land on the owner household (this household for owners).
      await familyRepository.addChild(householdId, {
        fullName: validated.fullName,
        dateOfBirth: validated.dateOfBirth,
        gender: childGender,
      });
      trackFamilyMemberAdded();
      setSavedChildName(validated.fullName);
      setChildName('');
      setChildDob('');
      setChildDobMonthRef(initialAddChildDobMonth());
      setChildGender('prefer_not_to_say');
      await refreshAll();
    } catch (error) {
      const message = error instanceof Error ? error.message : t('family.addChildFailedMessage');
      void alert(t('family.addChildFailed'), message);
    } finally {
      setBusy(false);
    }
  }

  if (isGuest) {
    return (
      <Screen
        padded={false}
        style={[styles.guestWrap, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <View style={[styles.heroShell, shadow.card]}>
          <LinearGradientFill
            colors={[
              { offset: '0%', color: SOFT },
              { offset: '100%', color: SOFT_END },
            ]}
            angle={130}
            style={styles.heroCompact}
          >
            <Users color={ACCENT} size={28} strokeWidth={2.2} />
            <AppText variant="screenTitle" style={styles.heroTitle}>
              {t('family.title')}
            </AppText>
            <AppText variant="subtitle" style={styles.heroSubtitle}>
              {t('family.guestSubtitle')}
            </AppText>
          </LinearGradientFill>
        </View>
        <Button
          style={[styles.primaryCta, shadow.soft]}
          onPress={() => router.push('/(auth)/login')}
          variant="plain"
        >
          <AppText variant="button" style={styles.primaryCtaLabel}>
            {t('common.signIn')}
          </AppText>
        </Button>
      </Screen>
    );
  }

  if (householdQuery.isLoading) {
    return <LoadingState title={t('family.loading')} />;
  }

  if (householdQuery.isError) {
    return (
      <ErrorState
        title={t('family.loadFailed.title')}
        message={
          householdQuery.error instanceof Error
            ? householdQuery.error.message
            : t('family.loadFailed.message')
        }
        actionLabel={t('common.retry')}
        onAction={() => {
          void householdQuery.refetch();
          void requestsQuery.refetch();
        }}
      />
    );
  }

  if (householdQuery.data && membersQuery.isError && membersQuery.data === undefined) {
    return (
      <ErrorState
        title={t('family.loadFailed.title')}
        message={
          membersQuery.error instanceof Error
            ? membersQuery.error.message
            : t('family.loadFailed.message')
        }
        actionLabel={t('common.retry')}
        onAction={() => {
          void membersQuery.refetch();
        }}
      />
    );
  }

  if (!householdQuery.data) {
    return (
      <Screen padded={false}>
        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        >
          <AnimatedSection index={0}>
            <FamilyHero title={t('family.startTitle')} subtitle={t('family.startSubtitle')} />
          </AnimatedSection>
          <AnimatedSection index={1}>
            <Button
              style={[styles.primaryCta, shadow.soft]}
              onPress={() => router.push('/(app)/family/setup')}
              variant="plain"
            >
              <UserPlus color="#FFFFFF" size={18} strokeWidth={2.25} />
              <AppText variant="button" style={styles.primaryCtaLabel}>
                {t('family.setupCta')}
              </AppText>
            </Button>
          </AnimatedSection>
          {(requestsQuery.data?.length ?? 0) > 0 ? (
            <AnimatedSection index={2}>
              <Button
                style={styles.secondaryCta}
                onPress={() => router.push('/(app)/family/requests')}
                variant="plain"
              >
                <Link2 color={ACCENT} size={18} strokeWidth={2.25} />
                <AppText variant="button" style={styles.secondaryCtaLabel}>
                  {t('family.viewRequests', { count: requestsQuery.data!.length })}
                </AppText>
              </Button>
            </AnimatedSection>
          ) : null}
        </Animated.ScrollView>
      </Screen>
    );
  }

  const children = childrenQuery.data ?? [];
  const writableHouseholdIds = new Set(writableHouseholdIdsQuery.data ?? []);
  const adults = (membersQuery.data ?? []).filter((m) => m.kind !== 'child');
  const invitedAdults = adults.filter((m) => m.kind === 'spouse');
  const pendingOutgoing = pendingOutgoingQuery.data ?? [];
  const usedInviteSeats = invitedAdults.length + pendingOutgoing.length;
  const inviteSeatsRemaining = familyAdultInviteSeatsRemaining(usedInviteSeats);
  const isHouseholdOwner = householdQuery.data?.createdByUserId === userId;
  const requestCount = requestsQuery.data?.length ?? 0;
  const canAddAnotherChild = canAddChildForRole({
    tier,
    currentVisibleOrFederatedCount: children.length,
    isFamilyPlanOwner: isHouseholdOwner,
  });
  const familyPlanAllowsInvite = canConnectSpouse(tier);
  const canSendInvite = isHouseholdOwner && canInviteFamilyMember(tier, usedInviteSeats);

  const bottomPad =
    keyboardHeight > 0
      ? Math.max(keyboardHeight - insets.bottom, 0) + spacing.xl * 2
      : insets.bottom + 40;
  const keyboardVerticalOffset = Platform.OS === 'ios' ? insets.top + FAMILY_HEADER_HEIGHT : 0;

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollYRef.current = event.nativeEvent.contentOffset.y;
  }

  return (
    <MiniAppKeyboardContext.Provider value={keyboardApi}>
      <Screen padded={false}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={keyboardVerticalOffset}
        >
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            automaticallyAdjustKeyboardInsets={false}
            contentInsetAdjustmentBehavior="never"
            scrollEventThrottle={16}
            onScroll={onScroll}
          >
            <AnimatedSection index={0}>
              <FamilyHero
                title={t('family.yourFamily')}
                subtitle={t('family.yourFamilySubtitle')}
                meta={t('family.meta', {
                  adults: adults.length,
                  adultsPlural: adults.length === 1 ? '' : 's',
                  children: children.length,
                  childrenPlural: children.length === 1 ? '' : 'ren',
                })}
              />
            </AnimatedSection>

            {requestCount > 0 ? (
              <AnimatedSection index={1}>
                <View style={[styles.card, styles.requestCard, shadow.soft]}>
                  <AppText variant="caption" style={styles.sectionEyebrow}>
                    {t('family.requests.title')}
                  </AppText>
                  <AppText variant="body">
                    {t('family.pendingRequests', {
                      count: requestCount,
                      plural: requestCount === 1 ? '' : 's',
                    })}
                  </AppText>
                  <Button
                    style={styles.secondaryCta}
                    onPress={() => router.push('/(app)/family/requests')}
                    variant="plain"
                  >
                    <Link2 color={ACCENT} size={16} strokeWidth={2.25} />
                    <AppText variant="button" style={styles.secondaryCtaLabel}>
                      {t('family.reviewRequests')}
                    </AppText>
                  </Button>
                </View>
              </AnimatedSection>
            ) : null}

            <AnimatedSection index={2}>
              <View style={[styles.card, shadow.soft]}>
                <AppText variant="caption" style={styles.sectionEyebrow}>
                  {t('family.parentsSpouse')}
                </AppText>
                {adults.map((member, index) => (
                  <View key={member.id}>
                    {index > 0 ? <View style={styles.divider} /> : null}
                    <View style={styles.memberRow}>
                      <View style={styles.avatar}>
                        <Users color={ACCENT} size={16} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <AppText variant="body" style={styles.memberName}>
                          {member.linkedUserId === userId && profileQuery.data?.fullName?.trim()
                            ? profileQuery.data.fullName.trim()
                            : member.fullName}
                        </AppText>
                        <AppText variant="caption" style={styles.muted}>
                          {member.kind === 'self'
                            ? t('family.kindSelf')
                            : isFamilyInviteRelationship(member.relationship)
                              ? t(`family.relationships.${member.relationship}`)
                              : t('family.kindMember')}
                        </AppText>
                      </View>
                      {isHouseholdOwner && member.kind === 'spouse' ? (
                        <Button
                          style={styles.removeChip}
                          disabled={busy}
                          onPress={() => void handleRemoveMember(member.id)}
                          variant="plain"
                        >
                          <AppText variant="caption" style={styles.removeChipLabel}>
                            {t('family.removeMember')}
                          </AppText>
                        </Button>
                      ) : null}
                    </View>
                  </View>
                ))}
                {adults.length === 0 ? (
                  <AppText variant="caption" style={styles.muted}>
                    {t('family.noAdults')}
                  </AppText>
                ) : null}

                {isHouseholdOwner && pendingOutgoing.length > 0 ? (
                  <>
                    <AppText
                      variant="caption"
                      style={[styles.sectionEyebrow, { marginTop: spacing.md }]}
                    >
                      {t('family.pendingInvites')}
                    </AppText>
                    {pendingOutgoing.map((invite) => (
                      <View key={invite.id} style={styles.memberRow}>
                        <View style={styles.avatar}>
                          <UserPlus color={ACCENT} size={16} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <AppText variant="body" style={styles.memberName}>
                            {invite.toEmail || invite.toPhone || invite.toUserId || '—'}
                          </AppText>
                          {isFamilyInviteRelationship(invite.relationship) ? (
                            <AppText variant="caption" style={styles.memberName}>
                              {t(`family.relationships.${invite.relationship}`)}
                            </AppText>
                          ) : null}
                          <AppText variant="caption" style={styles.muted}>
                            {t('family.pendingInviteMeta')}
                          </AppText>
                        </View>
                        <Button
                          style={styles.removeChip}
                          disabled={busy}
                          onPress={() => void handleCancelInvite(invite.id)}
                          variant="plain"
                        >
                          <AppText variant="caption" style={styles.removeChipLabel}>
                            {t('family.cancelInvite')}
                          </AppText>
                        </Button>
                      </View>
                    ))}
                  </>
                ) : null}
              </View>
            </AnimatedSection>

            <AnimatedSection index={3}>
              <View style={[styles.card, shadow.soft]}>
                <AppText variant="caption" style={styles.sectionEyebrow}>
                  {t('family.children')}
                </AppText>
                {children.map((child, index) => {
                  const canEditChild = writableHouseholdIds.has(child.householdId);
                  return (
                    <View key={child.id}>
                      {index > 0 ? <View style={styles.divider} /> : null}
                      {canEditChild ? (
                        <Button
                          style={styles.memberRow}
                          accessibilityRole="button"
                          accessibilityLabel={t('family.editChildA11y', { name: child.fullName })}
                          onPress={() => router.push(`/(app)/family/child/edit/${child.id}`)}
                          variant="plain"
                        >
                          <View style={styles.avatar}>
                            <Baby color={ACCENT} size={16} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <AppText variant="body" style={styles.memberName}>
                              {child.fullName}
                            </AppText>
                            <AppText variant="caption" style={styles.muted}>
                              {t('family.dobLabel', {
                                dob: formatDob(child.dateOfBirth),
                                gender: child.gender ?? '—',
                              })}
                            </AppText>
                          </View>
                          <AppText variant="caption" color="brand">
                            {t('family.editChild')}
                          </AppText>
                        </Button>
                      ) : (
                        <View style={styles.memberRow}>
                          <View style={styles.avatar}>
                            <Baby color={ACCENT} size={16} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <AppText variant="body" style={styles.memberName}>
                              {child.fullName}
                            </AppText>
                            <AppText variant="caption" style={styles.muted}>
                              {t('family.dobLabel', {
                                dob: formatDob(child.dateOfBirth),
                                gender: child.gender ?? '—',
                              })}
                            </AppText>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })}
                {children.length === 0 ? (
                  <AppText variant="caption" style={styles.muted}>
                    {t('family.noChildren')}
                  </AppText>
                ) : null}

                {savedChildName ? (
                  <>
                    <AppText variant="body" style={styles.memberName}>
                      {t('family.addChildSavedTitle')}
                    </AppText>
                    <AppText variant="caption" style={styles.muted}>
                      {t('family.addChildSavedMessage', { name: savedChildName })}
                    </AppText>
                    <Button
                      style={[styles.primaryCta, shadow.soft]}
                      onPress={() => setSavedChildName(null)}
                      variant="plain"
                    >
                      <AppText variant="button" style={styles.primaryCtaLabel}>
                        {t('common.done')}
                      </AppText>
                    </Button>
                  </>
                ) : !canAddAnotherChild ? (
                  <UpgradePrompt
                    title={
                      tier === 'family' && !isHouseholdOwner
                        ? t('family.childLimitTitle')
                        : tier === 'family'
                          ? t('profile.premium.familyChildLimitTitleFamily')
                          : tier === 'personal'
                            ? t('profile.premium.familyChildLimitTitleStandard')
                            : t('profile.premium.familyChildLimitTitleFree')
                    }
                    message={
                      tier === 'family' && !isHouseholdOwner
                        ? t('family.childLimitMessageFamilyInvitee')
                        : tier === 'family'
                          ? t('profile.premium.familyChildLimitMessageFamily')
                          : tier === 'personal'
                            ? t('profile.premium.familyChildLimitMessageStandard')
                            : t('profile.premium.familyChildLimitMessageFree')
                    }
                    showCta={tier !== 'family'}
                  />
                ) : (
                  <>
                    <AppText variant="body" style={styles.memberName}>
                      {t('family.addAnotherChild')}
                    </AppText>
                    <FormField label={t('family.child.name')}>
                      <Input
                        placeholder={t('family.child.name')}
                        value={childName}
                        onChangeText={setChildName}
                        autoCapitalize="words"
                      />
                    </FormField>
                    <FormField label={t('family.child.dob')} hint={t('family.child.dobHint')}>
                      <MonthCalendarNavigator
                        accentColor={ACCENT}
                        monthRef={childDobMonthRef}
                        onMonthChange={setChildDobMonthRef}
                        maximumYear={currentYear}
                      />
                      <MonthCalendarGrid
                        monthRef={childDobMonthRef}
                        onMonthChange={setChildDobMonthRef}
                        interactive
                        accentColor={ACCENT}
                        onDayPress={(dayKey) => {
                          if (dayKey > todayKey) return;
                          setChildDob(dayKey);
                        }}
                        getDayState={(dayKey) => ({
                          selected: dayKey === childDob,
                          today: dayKey === todayKey,
                          disabled: dayKey > todayKey,
                        })}
                      />
                      {childDob ? (
                        <View style={styles.dobSelectedRow}>
                          <AppText variant="body">
                            {t('family.child.dobSelected', { date: formatDobLabel(childDob) })}
                          </AppText>
                          <Button
                            accessibilityRole="button"
                            onPress={() => setChildDob('')}
                            hitSlop={8}
                            variant="plain"
                          >
                            <AppText variant="caption" color="brand">
                              {t('common.clear')}
                            </AppText>
                          </Button>
                        </View>
                      ) : null}
                    </FormField>
                    <FormField label={t('family.child.gender')}>
                      <View style={styles.chipRow}>
                        {FAMILY_GENDERS.map((g) => (
                          <ChoiceChip
                            key={g.value}
                            label={g.label}
                            selected={childGender === g.value}
                            onPress={() => setChildGender(g.value)}
                            accent={ACCENT}
                            soft={SOFT}
                          />
                        ))}
                      </View>
                    </FormField>
                    <Button
                      style={[styles.primaryCta, busy ? styles.ctaDisabled : null, shadow.soft]}
                      disabled={busy}
                      onPress={() => void handleAddChild()}
                      variant="plain"
                    >
                      <Baby color="#FFFFFF" size={18} strokeWidth={2.25} />
                      <AppText variant="button" style={styles.primaryCtaLabel}>
                        {busy ? t('common.saving') : t('family.addChild')}
                      </AppText>
                    </Button>
                  </>
                )}
              </View>
            </AnimatedSection>

            <AnimatedSection index={4}>
              <View style={[styles.card, shadow.soft]}>
                <AppText variant="caption" style={styles.sectionEyebrow}>
                  {t('family.connectSpouse')}
                </AppText>
                {!familyPlanAllowsInvite ? (
                  <UpgradePrompt
                    title={t('profile.premium.familySpouseTitle')}
                    message={t('profile.premium.familySpouseMessage')}
                  />
                ) : !isHouseholdOwner ? (
                  <AppText variant="caption" style={styles.muted}>
                    {t('family.memberOnlyHint')}
                  </AppText>
                ) : !canSendInvite ? (
                  <>
                    <AppText variant="caption" style={styles.muted}>
                      {t('family.inviteSeats', {
                        used: usedInviteSeats,
                        limit: FAMILY_ADULT_INVITE_LIMIT,
                        remaining: inviteSeatsRemaining,
                      })}
                    </AppText>
                    <AppText variant="body" style={{ marginTop: spacing.xs }}>
                      {t('family.inviteSeatsFull')}
                    </AppText>
                  </>
                ) : (
                  <>
                    <FormField
                      label={t('family.connectSpouse')}
                      hint={t('family.connectSpouseHint')}
                    >
                      <AppText variant="caption" style={styles.muted}>
                        {t('family.inviteSeats', {
                          used: usedInviteSeats,
                          limit: FAMILY_ADULT_INVITE_LIMIT,
                          remaining: inviteSeatsRemaining,
                        })}
                      </AppText>
                      <Input
                        placeholder={t('family.emailOrPhone')}
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={lookup}
                        onChangeText={(value) => {
                          setLookup(value);
                          setMatched(null);
                          setNotFound(false);
                          setRelationshipError(null);
                        }}
                      />
                    </FormField>
                    <Button
                      style={[
                        styles.secondaryCta,
                        busy || !lookup.trim() ? styles.ctaDisabled : null,
                      ]}
                      disabled={busy || !lookup.trim()}
                      onPress={() => void handleLookup()}
                      variant="plain"
                    >
                      <AppText variant="button" style={styles.secondaryCtaLabel}>
                        {busy ? t('family.searching') : t('family.find')}
                      </AppText>
                    </Button>

                    {matched ? (
                      <View style={styles.foundCard}>
                        <AppText variant="cardTitle" style={{ color: TITLE }}>
                          {matched.fullName}
                        </AppText>
                        <AppText variant="caption">
                          {t('family.emailLabel', { value: matched.email ?? '—' })}
                        </AppText>
                        <AppText variant="caption">
                          {t('family.phoneLabel', { value: matched.phone ?? '—' })}
                        </AppText>
                        {matched.countryCode ? (
                          <AppText variant="caption">
                            {t('family.locationLabel', {
                              value: matched.countryCode,
                            })}
                          </AppText>
                        ) : null}
                        <FormField
                          label={t('family.relationshipLabel')}
                          hint={t('family.relationshipHint')}
                          error={relationshipError ?? undefined}
                        >
                          <View style={styles.chipRow}>
                            {FAMILY_INVITE_RELATIONSHIPS.map((value) => {
                              const taken = takenRelationships.has(value);
                              return (
                                <ChoiceChip
                                  key={value}
                                  label={t(`family.relationships.${value}`)}
                                  selected={relationship === value}
                                  disabled={taken}
                                  onPress={() => {
                                    setRelationship(value);
                                    setRelationshipError(null);
                                  }}
                                  accent={ACCENT}
                                  soft={SOFT}
                                />
                              );
                            })}
                          </View>
                        </FormField>
                        <Button
                          style={[
                            styles.primaryCta,
                            busy || (relationship != null && takenRelationships.has(relationship))
                              ? styles.ctaDisabled
                              : null,
                          ]}
                          disabled={
                            busy || (relationship != null && takenRelationships.has(relationship))
                          }
                          onPress={() => {
                            if (!relationship) {
                              setRelationshipError(t('family.relationshipRequired'));
                              return;
                            }
                            if (takenRelationships.has(relationship)) {
                              setRelationshipError(t('family.relationshipUsed'));
                              return;
                            }
                            void handleConnect();
                          }}
                          variant="plain"
                        >
                          <AppText variant="button" style={styles.primaryCtaLabel}>
                            {t('family.connect')}
                          </AppText>
                        </Button>
                      </View>
                    ) : null}

                    {notFound ? (
                      <View style={styles.foundCard}>
                        <AppText variant="body">{t('family.notFound')}</AppText>
                        <AppText variant="caption" style={styles.inviteHint}>
                          {t('family.outsideInviteHint')}
                        </AppText>
                        <View style={styles.inviteMessageBox}>
                          <AppText variant="caption" style={styles.inviteMessageText}>
                            {outsideInviteMessage}
                          </AppText>
                        </View>
                        <View style={styles.inviteActions}>
                          <Button
                            style={styles.secondaryCta}
                            onPress={() => void handleCopyInvite()}
                            variant="plain"
                          >
                            <Copy color={ACCENT} size={16} strokeWidth={2.25} />
                            <AppText variant="button" style={styles.secondaryCtaLabel}>
                              {inviteCopied ? t('family.copiedInvite') : t('family.copyInvite')}
                            </AppText>
                          </Button>
                          <Button
                            style={styles.secondaryCta}
                            onPress={() => void handleShareInvite()}
                            variant="plain"
                          >
                            <Share2 color={ACCENT} size={16} strokeWidth={2.25} />
                            <AppText variant="button" style={styles.secondaryCtaLabel}>
                              {t('family.shareInvite')}
                            </AppText>
                          </Button>
                        </View>
                      </View>
                    ) : null}
                  </>
                )}
              </View>
            </AnimatedSection>
          </ScrollView>
        </KeyboardAvoidingView>
      </Screen>
    </MiniAppKeyboardContext.Provider>
  );
}

function FamilyHero({ title, subtitle, meta }: { title: string; subtitle: string; meta?: string }) {
  const { t } = useTranslation();
  return (
    <View style={[styles.heroShell, shadow.card]}>
      <LinearGradientFill
        colors={[
          { offset: '0%', color: SOFT },
          { offset: '55%', color: SOFT },
          { offset: '100%', color: SOFT_END },
        ]}
        angle={130}
        style={styles.hero}
      >
        <View style={styles.heroBlob} />
        <View style={[styles.heroBlobSm, { backgroundColor: ACCENT }]} />

        <View style={styles.heroIconRing}>
          <View style={styles.heroIconInner}>
            <Users color={ACCENT} size={28} strokeWidth={2.2} />
          </View>
        </View>

        <AppText variant="caption" style={styles.heroEyebrow}>
          {t('family.eyebrow')}
        </AppText>
        <AppText variant="screenTitle" style={styles.heroTitle}>
          {title}
        </AppText>
        <AppText variant="subtitle" style={styles.heroSubtitle}>
          {subtitle}
        </AppText>
        {meta ? (
          <View style={styles.metaPill}>
            <AppText variant="caption" style={styles.metaPillText}>
              {meta}
            </AppText>
          </View>
        ) : null}
      </LinearGradientFill>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  guestWrap: {
    paddingHorizontal: layoutSpacing.screenHorizontal,
    paddingTop: spacing.md,
    gap: spacing.md,
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: layoutSpacing.screenHorizontal,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  heroShell: {
    borderRadius: radius.xxl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
  },
  hero: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    minHeight: 168,
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  heroCompact: {
    padding: spacing.lg,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  heroBlob: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#BFDBFE',
    opacity: 0.65,
    top: -48,
    right: -36,
  },
  heroBlobSm: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    opacity: 0.12,
    bottom: 16,
    left: -12,
  },
  heroIconRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: `${ACCENT}33`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  heroIconInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${ACCENT}18`,
  },
  heroEyebrow: {
    color: ACCENT,
    fontFamily: fontFamily.semiBold,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    fontSize: 11,
  },
  heroTitle: {
    color: TITLE,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    color: palette.textSecondary,
    marginTop: 2,
  },
  metaPill: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderWidth: 1,
    borderColor: `${ACCENT}22`,
  },
  metaPillText: {
    color: ACCENT,
    fontFamily: fontFamily.semiBold,
  },
  card: {
    backgroundColor: palette.background,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.06)',
    padding: spacing.md,
    gap: spacing.sm,
  },
  requestCard: {
    borderColor: `${ACCENT}44`,
    backgroundColor: SOFT_END,
  },
  sectionEyebrow: {
    color: ACCENT,
    fontFamily: fontFamily.semiBold,
    letterSpacing: 0.35,
    textTransform: 'uppercase',
    fontSize: 11,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: palette.divider,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
  },
  removeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: '#FEE2E2',
  },
  removeChipLabel: {
    color: '#B91C1C',
    fontFamily: fontFamily.semiBold,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberName: {
    fontFamily: fontFamily.semiBold,
    color: palette.text,
  },
  muted: {
    color: palette.textSecondary,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dobSelectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  foundCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: ACCENT,
    backgroundColor: SOFT,
    padding: spacing.md,
    gap: spacing.xs,
  },
  inviteHint: {
    color: palette.textSecondary,
  },
  inviteMessageBox: {
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.divider,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  inviteMessageText: {
    color: palette.text,
    lineHeight: 20,
  },
  inviteActions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ACCENT,
    borderRadius: radius.xl,
    paddingVertical: 16,
  },
  primaryCtaLabel: {
    color: '#FFFFFF',
  },
  secondaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: ACCENT,
    backgroundColor: SOFT,
    paddingVertical: 14,
  },
  secondaryCtaLabel: {
    color: ACCENT,
  },
  ctaDisabled: {
    opacity: 0.45,
  },
});
