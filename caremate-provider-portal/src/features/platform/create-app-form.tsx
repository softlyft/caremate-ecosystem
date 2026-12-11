'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormActions, FormField, FormStack } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { createPlatformApp } from '@/domains/platform/actions';
import { SecretNotice } from '@/features/platform/secret-notice';

export function CreateAppForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [issued, setIssued] = useState<{ clientId: string; secret: string; appId: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      try {
        const created = await createPlatformApp({ name });
        setIssued(created);
        setName('');
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not create the app');
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create an app</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={onSubmit}>
          <FormStack>
            <FormField label="App name" htmlFor="platform-app-name" hint="Shown only inside this organisation.">
              <Input
                id="platform-app-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={80}
                required
                placeholder="Ward notifications"
              />
            </FormField>
            <FormActions>
              <Button type="submit" loading={pending} disabled={name.trim().length < 2}>
                Create app
              </Button>
            </FormActions>
          </FormStack>
        </form>
        {issued ? (
          <SecretNotice
            clientId={issued.clientId}
            secret={issued.secret}
            detailHref={`/app/developer/${issued.appId}`}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
