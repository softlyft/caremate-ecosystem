import { redirect } from 'next/navigation';
import { getProviderSession } from '@/lib/auth';
import { getEnabledModules } from '@/domains/modules/repository';
import { getOrganizationProfile } from '@/domains/org/repository';
import { getProviderNavBadges } from '@/lib/nav-badges';
import { AppShell } from '@/components/app-shell';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getProviderSession();
  if (!session) {
    redirect('/login');
  }

  const [enabled, navBadges, organization] = await Promise.all([
    getEnabledModules(session.activeOrganizationId),
    getProviderNavBadges(session.activeOrganizationId),
    getOrganizationProfile(session.activeOrganizationId),
  ]);

  return (
    <AppShell
      email={session.user.email ?? 'provider'}
      role={session.activeRole}
      organizationName={session.activeOrganizationName}
      enabledModules={[...enabled]}
      navBadges={navBadges}
      showDeveloper={organization?.profile?.verification_status === 'verified'}
    >
      {children}
    </AppShell>
  );
}
