import { platformSampleRequests } from '@/domains/platform/credentials';

export function SampleRequests({
  baseUrl,
  anonKey,
  clientId,
}: {
  baseUrl: string;
  anonKey: string;
  clientId: string;
}) {
  const sample = platformSampleRequests({ baseUrl, anonKey, clientId });
  return (
    <div className="space-y-4">
      <SampleBlock title="1. Exchange the client id and secret" code={sample.token} />
      <SampleBlock title="2. List connected patients" code={sample.list} />
      <SampleBlock title="3. Read one connected patient" code={sample.one} />
      <SampleBlock title="4. Send a notice" code={sample.notify} />
      <SampleBlock title="5. Read the emergency profile" code={sample.emergency} />
      <SampleBlock title="6. Send a message" code={sample.message} />
      <p className="text-sm text-muted">
        The token lasts 15 minutes. A patient who is not connected is not found. Reading returns
        the public patient id, display name, connection status, and accepted grants. Sending a
        notice also needs this app’s notification permission and the patient’s Notifications grant.
        The same idempotency key records the notice once. The notice appears in the patient’s
        CareMate inbox under this organisation’s name.         The emergency profile is returned when
        that patient has granted Emergency profile on the connection. A message
        is delivered in CareMate Messages under this organisation’s name when
        the app is allowed to message and the patient has allowed messaging.
      </p>
    </div>
  );
}

function SampleBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{title}</p>
      <pre className="overflow-x-auto rounded-lg bg-brand-navy px-4 py-3 text-xs leading-relaxed text-white">
        {code}
      </pre>
    </div>
  );
}
