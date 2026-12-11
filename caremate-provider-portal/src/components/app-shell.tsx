'use client';

import type { ProviderModuleKey } from '@/domains/modules/catalog';
import { CarePortalShell } from '@/components/care-portal-shell';
import type { CarePortalNavBadges } from '@/lib/nav-badges';
import { PROVIDER_NAV_GROUPS } from '@/lib/provider-nav';

export function AppShell({
  children,
  email,
  role,
  organizationName,
  enabledModules,
  navBadges,
  showDeveloper = false,
}: {
  children: React.ReactNode;
  email: string;
  role: Parameters<typeof CarePortalShell>[0]['role'];
  organizationName: string;
  enabledModules: ProviderModuleKey[];
  navBadges?: CarePortalNavBadges;
  showDeveloper?: boolean;
}) {
  const navGroups = showDeveloper
    ? PROVIDER_NAV_GROUPS
    : PROVIDER_NAV_GROUPS.filter((group) => group.label !== 'Developer');

  return (
    <CarePortalShell
      email={email}
      role={role}
      organizationName={organizationName}
      workspaceSubtitle="Care Portal"
      navGroups={navGroups}
      enabledModules={enabledModules}
      navBadges={navBadges}
    >
      {children}
    </CarePortalShell>
  );
}
