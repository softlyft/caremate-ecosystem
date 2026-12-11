import { requireProviderSession } from '@/lib/auth';
import { canManageOrg } from '@/constants/roles';
import { getOrganizationProfile } from '@/domains/org/repository';
import { getOrganizationSmartClient } from '@/domains/smart/repository';
import { SmartClientForm } from '@/components/features/smart-client-form';
import { PageHeader, PageShell } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function IntegrationsPage() {
  const session = await requireProviderSession();
  const [client, organization] = await Promise.all([
    getOrganizationSmartClient(session.activeOrganizationId),
    getOrganizationProfile(session.activeOrganizationId),
  ]);
  const canManage = canManageOrg(session.activeRole);
  const verified = organization?.profile?.verification_status === 'verified';

  return (
    <PageShell>
      <PageHeader
        title="Integrations"
        description="Register the SMART on FHIR client this organisation received from its EHR."
        actions={
          <Badge variant={client?.status === 'active' ? 'success' : 'secondary'}>
            {client ? (client.status === 'active' ? 'EHR connected' : 'Disabled') : 'Not configured'}
          </Badge>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Healthcare system</CardTitle>
          <CardDescription>
            Register with the EHR as this organisation, then save the client id here. A connected
            patient at a verified organisation can retrieve their chart from CareMate Patient.
            {verified
              ? ''
              : ' Patients will not see that action until this organisation is verified.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SmartClientForm client={client} canManage={canManage} />
        </CardContent>
      </Card>
    </PageShell>
  );
}
