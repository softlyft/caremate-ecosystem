import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { glossyStackHeaderOptions } from '@/components/navigation/glossyStackHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/form-controls';
import { ErrorState, LoadingState, Screen } from '@/components/ui/screen-states';
import { QUERY_KEYS } from '@/constants/config';
import { useTranslation } from '@/domains/localization';
import { readSmartChart, type SmartChart } from '@/domains/smart/chart';
import { authorizeSmartClient, forgetSmartClient, SmartAuthCancelled } from '@/domains/smart/oauth';
import { getOrganizationSmartClient } from '@/domains/smart/repository';
import { readSmartSession } from '@/domains/smart/session';
import { palette, spacing } from '@/theme';

export default function ProviderEhrScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const { organizationId = '' } = useLocalSearchParams<{ organizationId: string }>();
  const chartKey = [...QUERY_KEYS.providerConnections, 'smart-chart', organizationId];

  useLayoutEffect(() => {
    navigation.setOptions(
      glossyStackHeaderOptions({
        title: t('nearby.ehr.title'),
        accent: palette.brandBlue,
        soft: palette.brandBlueLight,
        softEnd: '#EFF6FF',
        titleColor: palette.brandBlue,
        backAccessibilityLabel: t('nearby.detail.backToNearby'),
        backFallbackHref: '/(app)/(tabs)/providers',
      }),
    );
  }, [navigation, t]);

  const configQuery = useQuery({
    queryKey: [...QUERY_KEYS.providerConnections, 'smart', organizationId],
    queryFn: () => getOrganizationSmartClient(organizationId),
    enabled: Boolean(organizationId),
  });

  const chartQuery = useQuery({
    queryKey: chartKey,
    queryFn: async (): Promise<SmartChart | null> => {
      const config = configQuery.data;
      if (!config) return null;
      const session = await readSmartSession(organizationId);
      if (
        !session ||
        session.clientId !== config.clientId ||
        session.fhirBase !== config.fhirBaseUrl
      ) {
        return null;
      }
      return readSmartChart(organizationId, session);
    },
    enabled: Boolean(configQuery.data),
  });

  const signIn = useMutation({
    mutationFn: async () => {
      const config = configQuery.data;
      if (!config) throw new Error(t('nearby.ehr.unavailableMessage'));
      const session = await authorizeSmartClient({
        organizationId,
        fhirBase: config.fhirBaseUrl,
        clientId: config.clientId,
        scopes: config.scopes,
      });
      return readSmartChart(organizationId, session);
    },
    onSuccess: (chart) => {
      queryClient.setQueryData(chartKey, chart);
    },
  });

  const chart = chartQuery.data ?? null;
  const signInError =
    signIn.error && !(signIn.error instanceof SmartAuthCancelled) ? signIn.error.message : null;
  const chartError = chartQuery.error instanceof Error ? chartQuery.error.message : null;

  if (configQuery.isLoading || (configQuery.data && chartQuery.isLoading)) {
    return <LoadingState title={t('nearby.ehr.loading')} />;
  }

  if (!configQuery.data) {
    return (
      <ErrorState
        title={t('nearby.ehr.unavailableTitle')}
        message={t('nearby.ehr.unavailableMessage')}
      />
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.stack}>
        {chart ? (
          <View style={styles.stack}>
            <AppText variant="cardTitle">{chart.patientName}</AppText>
            <AppText variant="quickActionSubtitle" style={styles.meta}>
              Patient/{chart.patientId}
            </AppText>
            {chart.birthDate ? <AppText variant="body">{chart.birthDate}</AppText> : null}
            {chart.identifier ? <AppText variant="body">{chart.identifier}</AppText> : null}
            <AppText variant="cardTitle" style={styles.section}>
              {t('nearby.ehr.encounters')}
            </AppText>
            {chart.encounters.length === 0 ? (
              <AppText variant="body">{t('nearby.ehr.emptyEncounters')}</AppText>
            ) : (
              chart.encounters.map((encounter) => (
                <AppText key={encounter.id} variant="body">
                  {encounter.label}
                </AppText>
              ))
            )}
            <AppText variant="cardTitle" style={styles.section}>
              {t('nearby.ehr.conditions')}
            </AppText>
            {chart.conditions.length === 0 ? (
              <AppText variant="body">{t('nearby.ehr.emptyConditions')}</AppText>
            ) : (
              chart.conditions.map((condition) => (
                <AppText key={condition} variant="body">
                  {condition}
                </AppText>
              ))
            )}
          </View>
        ) : (
          <AppText variant="body">{signInError ?? chartError ?? t('nearby.ehr.intro')}</AppText>
        )}
        {!chart ? (
          <Button
            label={t('nearby.ehr.retrieve')}
            onPress={() => signIn.mutate()}
            disabled={signIn.isPending}
          />
        ) : (
          <Button
            label={t('nearby.ehr.signOut')}
            variant="secondary"
            onPress={() => {
              void forgetSmartClient(organizationId).then(() => {
                queryClient.setQueryData(chartKey, null);
                signIn.reset();
              });
            }}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  meta: {
    color: palette.textSecondary,
  },
  section: {
    marginTop: spacing.sm,
  },
});
