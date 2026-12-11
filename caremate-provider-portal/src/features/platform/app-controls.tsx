'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  replacePlatformAppSecret,
  setPlatformAppMessages,
  setPlatformAppNotifications,
  setPlatformAppStatus,
} from '@/domains/platform/actions';
import { SecretNotice } from '@/features/platform/secret-notice';

export function AppControls({
  appId,
  clientId,
  status,
  notificationsEnabled,
  messagesEnabled,
  canManage,
}: {
  appId: string;
  clientId: string;
  status: 'active' | 'disabled';
  notificationsEnabled: boolean;
  messagesEnabled: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [secret, setSecret] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!canManage) return null;

  function replaceSecret() {
    startTransition(async () => {
      try {
        const next = await replacePlatformAppSecret(appId);
        setSecret(next.secret);
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not replace the secret');
      }
    });
  }

  function updateNotifications(enabled: boolean) {
    startTransition(async () => {
      try {
        await setPlatformAppNotifications(appId, enabled);
        toast.success(enabled ? 'Notifications allowed for this app' : 'Notifications turned off');
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not update notifications');
      }
    });
  }

  function updateMessages(enabled: boolean) {
    startTransition(async () => {
      try {
        await setPlatformAppMessages(appId, enabled);
        toast.success(enabled ? 'Messaging allowed for this app' : 'Messaging turned off');
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not update messaging');
      }
    });
  }

  function updateStatus(next: 'active' | 'disabled') {
    startTransition(async () => {
      try {
        await setPlatformAppStatus(appId, next);
        setSecret(null);
        toast.success(next === 'active' ? 'App enabled' : 'App disabled');
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Could not update the app');
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" loading={pending} onClick={replaceSecret}>
          Replace secret
        </Button>
        {status === 'active' ? (
          <Button type="button" variant="outline" disabled={pending} onClick={() => updateStatus('disabled')}>
            Disable app
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled={pending} onClick={() => updateStatus('active')}>
            Enable app
          </Button>
        )}
        {notificationsEnabled ? (
          <Button type="button" variant="outline" disabled={pending} onClick={() => updateNotifications(false)}>
            Turn off notifications
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled={pending} onClick={() => updateNotifications(true)}>
            Allow notifications
          </Button>
        )}
        {messagesEnabled ? (
          <Button type="button" variant="outline" disabled={pending} onClick={() => updateMessages(false)}>
            Turn off messaging
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled={pending} onClick={() => updateMessages(true)}>
            Allow messaging
          </Button>
        )}
      </div>
      <p className="text-sm text-muted">
        {notificationsEnabled
          ? 'This app can send a notice after the patient grants Notifications on the connection.'
          : 'Notifications stay off until you allow them here and the patient grants Notifications on the connection.'}
      </p>
      <p className="text-sm text-muted">
        {messagesEnabled
          ? 'This app can send a message into the organisation thread after the patient has allowed messaging.'
          : 'Messaging stays off until you allow it here. The patient allows messaging on the connection, and can revoke it.'}
      </p>
      {secret ? <SecretNotice clientId={clientId} secret={secret} /> : null}
    </div>
  );
}
