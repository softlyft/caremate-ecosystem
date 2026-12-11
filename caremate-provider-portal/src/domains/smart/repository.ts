import { createClient } from '@/lib/supabase/server';

export type OrganizationSmartClient = {
  organizationId: string;
  displayName: string | null;
  fhirBaseUrl: string;
  clientId: string;
  scopes: string;
  status: 'active' | 'disabled';
  hasSecret: boolean;
  updatedAt: string;
};

export async function getOrganizationSmartClient(
  organizationId: string,
): Promise<OrganizationSmartClient | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('organization_smart_clients')
    .select('organization_id, display_name, fhir_base_url, client_id, scopes, status, updated_at')
    .eq('organization_id', organizationId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const secret = await supabase
    .from('organization_smart_client_secrets')
    .select('organization_id')
    .eq('organization_id', organizationId)
    .maybeSingle();
  if (secret.error) throw new Error(secret.error.message);

  return {
    organizationId: data.organization_id,
    displayName: data.display_name,
    fhirBaseUrl: data.fhir_base_url,
    clientId: data.client_id,
    scopes: data.scopes,
    status: data.status === 'disabled' ? 'disabled' : 'active',
    hasSecret: Boolean(secret.data),
    updatedAt: data.updated_at,
  };
}

export async function saveOrganizationSmartClient(input: {
  organizationId: string;
  userId: string;
  displayName: string | null;
  fhirBaseUrl: string;
  clientId: string;
  scopes: string;
  status: 'active' | 'disabled';
  secret: string | null;
  clearSecret: boolean;
}): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from('organization_smart_clients').upsert(
    {
      organization_id: input.organizationId,
      display_name: input.displayName,
      fhir_base_url: input.fhirBaseUrl,
      client_id: input.clientId,
      scopes: input.scopes,
      status: input.status,
      created_by: input.userId,
    },
    { onConflict: 'organization_id' },
  );
  if (error) throw new Error(error.message);

  if (input.clearSecret) {
    const removed = await supabase
      .from('organization_smart_client_secrets')
      .delete()
      .eq('organization_id', input.organizationId);
    if (removed.error) throw new Error(removed.error.message);
    return;
  }

  if (!input.secret) return;

  const saved = await supabase.from('organization_smart_client_secrets').upsert(
    {
      organization_id: input.organizationId,
      secret: input.secret,
    },
    { onConflict: 'organization_id' },
  );
  if (saved.error) throw new Error(saved.error.message);
}

export async function deleteOrganizationSmartClient(organizationId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from('organization_smart_clients')
    .delete()
    .eq('organization_id', organizationId);
  if (error) throw new Error(error.message);
}
