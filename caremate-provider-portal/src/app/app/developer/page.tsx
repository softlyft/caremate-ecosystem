import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader, PageShell } from '@/components/page-header';
import { canManageOrg } from '@/constants/roles';
import { getOrganizationProfile } from '@/domains/org/repository';
import { listOrganizationPlatformApps } from '@/domains/platform/repository';
import { CreateAppForm } from '@/features/platform/create-app-form';
import { requireProviderSession } from '@/lib/auth';

export default async function DeveloperAppsPage() {
  const session = await requireProviderSession();
  const organization = await getOrganizationProfile(session.activeOrganizationId);
  const verified = organization?.profile?.verification_status === 'verified';
  const apps = verified ? await listOrganizationPlatformApps(session.activeOrganizationId) : [];

  return (
    <PageShell>
      <PageHeader
        title="Developer"
        description="Create an app, then call CareMate with its client id and secret. The calls can read patients who are connected to this organisation."
      />
      {verified ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Apps</CardTitle>
            </CardHeader>
            <CardContent>
              {apps.length === 0 ? (
                <p className="text-sm text-muted">No apps yet. Create one to receive a client id and a secret.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {apps.map((app) => (
                    <li key={app.id}>
                      <Link
                        href={`/app/developer/${app.id}`}
                        className="flex items-center justify-between gap-3 py-3 hover:text-primary"
                      >
                        <span>
                          <span className="block font-medium">{app.name}</span>
                          <span className="block font-mono text-xs text-muted">{app.clientId}</span>
                        </span>
                        <Badge variant={app.status === 'active' ? 'success' : 'secondary'}>
                          {app.status === 'active' ? 'Active' : 'Disabled'}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          {canManageOrg(session.activeRole) ? <CreateAppForm /> : null}
        </>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Verification comes first</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              A verified organisation can create apps here. Finish organisation verification, then
              return to this page.
            </p>
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
