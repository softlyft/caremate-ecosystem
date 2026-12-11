import { notFound } from 'next/navigation';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader, PageShell } from '@/components/page-header';
import { canManageOrg } from '@/constants/roles';
import { getOrganizationProfile } from '@/domains/org/repository';
import { getOrganizationPlatformApp } from '@/domains/platform/repository';
import { AppControls } from '@/features/platform/app-controls';
import { SampleRequests } from '@/features/platform/sample-requests';
import { requireProviderSession } from '@/lib/auth';

export default async function DeveloperAppPage({ params }: { params: Promise<{ appId: string }> }) {
  const { appId } = await params;
  const session = await requireProviderSession();
  const organization = await getOrganizationProfile(session.activeOrganizationId);
  if (organization?.profile?.verification_status !== 'verified') notFound();

  const app = await getOrganizationPlatformApp(session.activeOrganizationId, appId);
  if (!app) notFound();

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

  return (
    <PageShell>
      <PageHeader
        title={app.name}
        description="Use this client id with the secret from creation. Replacing the secret stops the previous one immediately."
        actions={
          <Badge variant={app.status === 'active' ? 'success' : 'secondary'}>
            {app.status === 'active' ? 'Active' : 'Disabled'}
          </Badge>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>Credentials</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs text-muted">Client ID</p>
            <p className="break-all font-mono text-sm">{app.clientId}</p>
          </div>
          <div>
            <p className="text-xs text-muted">Scope</p>
            <p className="font-mono text-sm">{app.scopes}</p>
          </div>
          <AppControls
            appId={app.id}
            clientId={app.clientId}
            status={app.status}
            notificationsEnabled={app.scopes.includes('notifications:write')}
            messagesEnabled={app.scopes.includes('messages:write')}
            canManage={canManageOrg(session.activeRole)}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Sample requests</CardTitle>
        </CardHeader>
        <CardContent>
          <SampleRequests baseUrl={baseUrl} anonKey={anonKey} clientId={app.clientId} />
        </CardContent>
      </Card>
    </PageShell>
  );
}
