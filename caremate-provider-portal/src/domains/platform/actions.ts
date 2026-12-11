'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireManageAccess } from '@/lib/auth';
import { getOrganizationProfile } from '@/domains/org/repository';
import { createClient } from '@/lib/supabase/server';
import {
  generatePlatformCredentials,
  hashPlatformSecret,
  platformScopeFlags,
  platformScopes,
} from '@/domains/platform/credentials';
import { countOrganizationPlatformApps, platformAppLimit } from '@/domains/platform/repository';

const nameSchema = z.object({
  name: z.string().trim().min(2).max(80),
});

export type CreatedPlatformApp = {
  appId: string;
  clientId: string;
  secret: string;
};

async function requireVerifiedManager() {
  const session = await requireManageAccess();
  const organization = await getOrganizationProfile(session.activeOrganizationId);
  if (organization?.profile?.verification_status !== 'verified') {
    throw new Error('This organisation must be verified before it can create an app');
  }
  return session;
}

export async function createPlatformApp(input: { name: string }): Promise<CreatedPlatformApp> {
  const session = await requireVerifiedManager();
  const parsed = nameSchema.parse(input);
  const count = await countOrganizationPlatformApps(session.activeOrganizationId);
  if (count >= platformAppLimit()) {
    throw new Error(`An organisation can have up to ${platformAppLimit()} apps`);
  }

  const { clientId, secret } = generatePlatformCredentials();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('organization_platform_apps')
    .insert({
      organization_id: session.activeOrganizationId,
      name: parsed.name,
      client_id: clientId,
      scopes: 'patients:read',
      status: 'active',
      created_by: session.user.id,
    })
    .select('id')
    .single();

  if (error) {
    if (error.code === '23505') throw new Error('An app with this name already exists');
    throw new Error(error.message);
  }

  const secretRow = await supabase.from('organization_platform_app_secrets').insert({
    app_id: data.id,
    secret_hash: hashPlatformSecret(secret),
  });
  if (secretRow.error) {
    await supabase.from('organization_platform_apps').delete().eq('id', data.id);
    throw new Error(secretRow.error.message);
  }

  revalidatePath('/app/developer');
  return { appId: data.id, clientId, secret };
}

export async function replacePlatformAppSecret(appId: string): Promise<{ secret: string }> {
  const session = await requireVerifiedManager();
  const supabase = await createClient();
  const existing = await supabase
    .from('organization_platform_apps')
    .select('id')
    .eq('id', appId)
    .eq('organization_id', session.activeOrganizationId)
    .maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (!existing.data) throw new Error('App not found');

  const { secret } = generatePlatformCredentials();
  const { error } = await supabase.from('organization_platform_app_secrets').upsert({
    app_id: appId,
    secret_hash: hashPlatformSecret(secret),
  });
  if (error) throw new Error(error.message);

  revalidatePath(`/app/developer/${appId}`);
  return { secret };
}

export async function setPlatformAppStatus(
  appId: string,
  status: 'active' | 'disabled',
): Promise<void> {
  const session = await requireVerifiedManager();
  const supabase = await createClient();
  const { error } = await supabase
    .from('organization_platform_apps')
    .update({ status })
    .eq('id', appId)
    .eq('organization_id', session.activeOrganizationId);
  if (error) throw new Error(error.message);
  revalidatePath('/app/developer');
  revalidatePath(`/app/developer/${appId}`);
}

async function updatePlatformAppScopes(
  appId: string,
  next: { notifications?: boolean; messages?: boolean },
): Promise<void> {
  const session = await requireVerifiedManager();
  const supabase = await createClient();
  const existing = await supabase
    .from('organization_platform_apps')
    .select('scopes')
    .eq('id', appId)
    .eq('organization_id', session.activeOrganizationId)
    .maybeSingle();
  if (existing.error) throw new Error(existing.error.message);
  if (!existing.data) throw new Error('App not found');

  const current = platformScopeFlags(existing.data.scopes);
  const { error } = await supabase
    .from('organization_platform_apps')
    .update({
      scopes: platformScopes({
        notifications: next.notifications ?? current.notifications,
        messages: next.messages ?? current.messages,
      }),
    })
    .eq('id', appId)
    .eq('organization_id', session.activeOrganizationId);
  if (error) throw new Error(error.message);
  revalidatePath(`/app/developer/${appId}`);
}

export async function setPlatformAppNotifications(appId: string, enabled: boolean): Promise<void> {
  await updatePlatformAppScopes(appId, { notifications: enabled });
}

export async function setPlatformAppMessages(appId: string, enabled: boolean): Promise<void> {
  await updatePlatformAppScopes(appId, { messages: enabled });
}
