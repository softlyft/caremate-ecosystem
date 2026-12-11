import { supabase } from '@/lib/supabase';

export type OrganizationSmartClient = {
  organizationId: string;
  displayName: string | null;
  fhirBaseUrl: string;
  clientId: string;
  scopes: string;
};

export async function getOrganizationSmartClient(
  organizationId: string,
): Promise<OrganizationSmartClient | null> {
  const { data, error } = await supabase
    .from('organization_smart_clients')
    .select('organization_id, display_name, fhir_base_url, client_id, scopes, status')
    .eq('organization_id', organizationId)
    .eq('status', 'active')
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    organizationId: data.organization_id,
    displayName: data.display_name,
    fhirBaseUrl: data.fhir_base_url,
    clientId: data.client_id,
    scopes: data.scopes,
  };
}
