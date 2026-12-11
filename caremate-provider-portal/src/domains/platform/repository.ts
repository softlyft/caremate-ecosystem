import { createClient } from '@/lib/supabase/server';

export type OrganizationPlatformApp = {
  id: string;
  name: string;
  clientId: string;
  scopes: string;
  status: 'active' | 'disabled';
  createdAt: string;
};

const MAX_APPS = 20;

export async function listOrganizationPlatformApps(
  organizationId: string,
): Promise<OrganizationPlatformApp[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('organization_platform_apps')
    .select('id, name, client_id, scopes, status, created_at')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map(mapApp);
}

export async function getOrganizationPlatformApp(
  organizationId: string,
  appId: string,
): Promise<OrganizationPlatformApp | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('organization_platform_apps')
    .select('id, name, client_id, scopes, status, created_at')
    .eq('organization_id', organizationId)
    .eq('id', appId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapApp(data) : null;
}

export async function countOrganizationPlatformApps(organizationId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from('organization_platform_apps')
    .select('id', { count: 'exact', head: true })
    .eq('organization_id', organizationId);

  if (error) throw new Error(error.message);
  return count ?? 0;
}

export function platformAppLimit(): number {
  return MAX_APPS;
}

function mapApp(row: {
  id: string;
  name: string;
  client_id: string;
  scopes: string;
  status: string;
  created_at: string;
}): OrganizationPlatformApp {
  return {
    id: row.id,
    name: row.name,
    clientId: row.client_id,
    scopes: row.scopes,
    status: row.status === 'disabled' ? 'disabled' : 'active',
    createdAt: row.created_at,
  };
}
