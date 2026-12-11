'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireManageAccess } from '@/lib/auth';
import {
  deleteOrganizationSmartClient,
  saveOrganizationSmartClient,
} from '@/domains/smart/repository';
import { SMART_STANDALONE_SCOPES, normalizeFhirBaseUrl } from '@/domains/smart/fhir-base';

const saveSchema = z.object({
  display_name: z.string().trim().max(120).optional().nullable(),
  fhir_base_url: z.string().trim().min(1, 'Enter the FHIR base URL.'),
  client_id: z.string().trim().min(1, 'Enter the client id.').max(200),
  client_secret: z.string().max(500).optional().nullable(),
  status: z.enum(['active', 'disabled']),
  clear_secret: z.boolean().optional(),
});

export async function saveSmartClientAction(formData: FormData) {
  const session = await requireManageAccess();
  const parsed = saveSchema.parse({
    display_name: formData.get('display_name') || null,
    fhir_base_url: formData.get('fhir_base_url'),
    client_id: formData.get('client_id'),
    client_secret: formData.get('client_secret') || null,
    status: formData.get('status') || 'active',
    clear_secret: formData.get('clear_secret') === 'on',
  });

  const secret = parsed.client_secret?.trim() || null;
  await saveOrganizationSmartClient({
    organizationId: session.activeOrganizationId,
    userId: session.user.id,
    displayName: parsed.display_name?.trim() || null,
    fhirBaseUrl: normalizeFhirBaseUrl(parsed.fhir_base_url),
    clientId: parsed.client_id,
    scopes: SMART_STANDALONE_SCOPES,
    status: parsed.status,
    secret,
    clearSecret: parsed.clear_secret === true && !secret,
  });

  revalidatePath('/app/integrations');
}

export async function removeSmartClientAction() {
  const session = await requireManageAccess();
  await deleteOrganizationSmartClient(session.activeOrganizationId);
  revalidatePath('/app/integrations');
}
