'use client';

import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { FormActions, FormField, FormStack } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { removeSmartClientAction, saveSmartClientAction } from '@/domains/smart/actions';
import {
  SMART_DEV_REDIRECT_URI,
  SMART_REDIRECT_URI,
  SMART_STANDALONE_SCOPES,
} from '@/domains/smart/fhir-base';
import type { OrganizationSmartClient } from '@/domains/smart/repository';

export function SmartClientForm({
  client,
  canManage,
}: {
  client: OrganizationSmartClient | null;
  canManage: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(async () => {
          try {
            await saveSmartClientAction(formData);
            toast.success('EHR connection saved');
          } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Save failed');
          }
        });
      }}
    >
      <FormStack>
        <FormField
          label="Display name"
          htmlFor="display_name"
          hint="Shown to your staff. Patients see the organisation name from CareMate."
        >
          <Input
            id="display_name"
            name="display_name"
            defaultValue={client?.displayName ?? ''}
            placeholder="Hospital A OpenMRS"
            disabled={!canManage || pending}
            maxLength={120}
          />
        </FormField>
        <FormField
          label="FHIR base URL"
          htmlFor="fhir_base_url"
          hint="The EHR address. A server root such as http://localhost:8103 is stored as its /fhir/R4 base."
        >
          <Input
            id="fhir_base_url"
            name="fhir_base_url"
            defaultValue={client?.fhirBaseUrl ?? ''}
            placeholder="https://ehr.example.org/fhir/R4"
            disabled={!canManage || pending}
            required
          />
        </FormField>
        <FormField
          label="Client ID"
          htmlFor="client_id"
          hint="The client id this organisation received when it registered with the EHR."
        >
          <Input
            id="client_id"
            name="client_id"
            defaultValue={client?.clientId ?? ''}
            disabled={!canManage || pending}
            required
            autoComplete="off"
          />
        </FormField>
        {canManage ? (
          <FormField
            label="Client secret"
            htmlFor="client_secret"
            hint={
              client?.hasSecret
                ? 'A secret is saved. Leave this blank to keep it. CareMate Patient signs in with PKCE and does not receive the secret.'
                : 'Optional. Leave blank for a public PKCE client. CareMate Patient does not receive a secret.'
            }
          >
            <Input
              id="client_secret"
              name="client_secret"
              type="password"
              disabled={pending}
              autoComplete="new-password"
              placeholder={client?.hasSecret ? 'Saved' : ''}
            />
          </FormField>
        ) : null}
        {client?.hasSecret && canManage ? (
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" name="clear_secret" disabled={pending} />
            Remove the saved secret
          </label>
        ) : null}
        <FormField label="Status" htmlFor="status">
          <Select
            id="status"
            name="status"
            defaultValue={client?.status ?? 'active'}
            disabled={!canManage || pending}
          >
            <option value="active">Active</option>
            <option value="disabled">Disabled</option>
          </Select>
        </FormField>
        <div className="rounded-lg bg-surface-muted px-3 py-3 text-sm">
          <p className="font-medium text-foreground">Register these redirects at the EHR</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{SMART_REDIRECT_URI}</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{SMART_DEV_REDIRECT_URI}</p>
          <p className="mt-2 text-xs text-muted">Scopes CareMate Patient requests: {SMART_STANDALONE_SCOPES}</p>
        </div>
        {canManage ? (
          <FormActions>
            <Button type="submit" loading={pending} loadingLabel="Saving…">
              Save EHR connection
            </Button>
            {client ? (
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => {
                  startTransition(async () => {
                    try {
                      await removeSmartClientAction();
                      toast.success('EHR connection removed');
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : 'Remove failed');
                    }
                  });
                }}
              >
                Remove
              </Button>
            ) : null}
          </FormActions>
        ) : (
          <p className="text-sm text-muted">Only an owner or administrator can change this connection.</p>
        )}
      </FormStack>
    </form>
  );
}
