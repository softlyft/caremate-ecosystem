import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader, PageShell } from '@/components/page-header';
import { requireProviderSession } from '@/lib/auth';

const READ_SCOPE = 'patients:read';
const NOTIFY_SCOPE = 'notifications:write';
const MESSAGE_SCOPE = 'messages:write';

export default async function DeveloperDocsPage() {
  await requireProviderSession();
  const baseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || 'https://<project>.supabase.co').replace(
    /\/$/,
    '',
  );
  const root = `${baseUrl}/functions/v1`;

  return (
    <PageShell>
      <PageHeader
        title="API reference"
        description="CareMate platform API for a verified organisation. Calls use the client id and secret from an app, and they can reach only patients connected to that organisation."
      />

      <Card>
        <CardHeader>
          <CardTitle>Calling the API</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>
            Every request goes to <Code>{root}</Code> and includes the project anon key in the{' '}
            <Code>apikey</Code> header. The anon key identifies the project. The client secret is
            what authorises the app.
          </p>
          <FieldList
            rows={[
              ['Token', 'POST /platform-token'],
              ['Patients', 'GET /platform-patients'],
              ['One patient', 'GET /platform-patients?patient_id='],
              ['Notice', 'POST /platform-notify'],
              ['Emergency profile', 'GET /platform-emergency?patient_id='],
              ['Message', 'POST /platform-messages'],
            ]}
          />
          <p>
            A token lasts 15 minutes. Reading patients requires <Code>{READ_SCOPE}</Code>. Sending a
            notice also requires <Code>{NOTIFY_SCOPE}</Code>. Sending a message also requires{' '}
            <Code>{MESSAGE_SCOPE}</Code>. An owner or administrator turns each one on for that app.
          </p>
        </CardContent>
      </Card>

      <Endpoint
        method="POST"
        path={`${root}/platform-token`}
        summary="Exchange the client id and secret for an access token."
        request={`curl -s -X POST '${root}/platform-token' \\
  -H 'apikey: <anon key>' \\
  -H 'Content-Type: application/json' \\
  -d '{"grant_type":"client_credentials","client_id":"<client id>","client_secret":"<secret>"}'`}
        response={`{
  "access_token": "<token>",
  "token_type": "Bearer",
  "expires_in": 900,
  "scope": "${READ_SCOPE}"
}`}
        notes={[
          'grant_type must be client_credentials. The same fields may be sent as JSON or as application/x-www-form-urlencoded.',
          `scope is ${READ_SCOPE}, plus ${NOTIFY_SCOPE} when notifications are allowed, plus ${MESSAGE_SCOPE} when messaging is allowed.`,
          'An unknown client, a wrong secret, a disabled app, and an organisation that is no longer verified are rejected.',
        ]}
      />

      <Endpoint
        method="GET"
        path={`${root}/platform-patients`}
        summary="List patients with an approved connection to this organisation."
        request={`curl -s '${root}/platform-patients' \\
  -H 'apikey: <anon key>' \\
  -H 'Authorization: Bearer <access_token>'`}
        response={`{
  "patients": [
    {
      "id": "123456789012",
      "display_name": "Ada Lovelace",
      "connection_status": "approved",
      "grants": ["messaging", "notifications"]
    }
  ],
  "truncated": false
}`}
        notes={[
          'id is the public CareMate patient id. Pending, rejected, and disconnected patients are omitted.',
          'grants lists the consent codes the patient has accepted for this organisation. A missing grant leaves that code out.',
          'The list returns at most 100 patients. truncated is true when more approved connections exist.',
          'The response includes no email, phone, date of birth, or clinical record.',
        ]}
      />

      <Endpoint
        method="GET"
        path={`${root}/platform-patients?patient_id=`}
        summary="Read one connected patient."
        request={`curl -s '${root}/platform-patients?patient_id=<id from the list>' \\
  -H 'apikey: <anon key>' \\
  -H 'Authorization: Bearer <access_token>'`}
        response={`{
  "patient": {
    "id": "123456789012",
    "display_name": "Ada Lovelace",
    "connection_status": "approved",
    "grants": ["notifications"]
  }
}`}
        notes={[
          'patient_id is 6 to 20 letters or numbers. Use an id returned by the list.',
          'A patient who is not an approved connection of this organisation is not found.',
        ]}
      />

      <Endpoint
        method="POST"
        path={`${root}/platform-notify`}
        summary="Send one notice to a connected patient who has granted Notifications."
        request={`curl -s -X POST '${root}/platform-notify' \\
  -H 'apikey: <anon key>' \\
  -H 'Authorization: Bearer <access_token>' \\
  -H 'Content-Type: application/json' \\
  -d '{"patient_id":"<id from the list>","title":"Visit reminder","body":"Your visit is tomorrow at 09:00.","idempotency_key":"visit-2026-12-11"}'`}
        response={`{
  "inbox": "recorded",
  "push": "sent"
}`}
        notes={[
          'title is 1 to 80 characters. body is 1 to 240 characters. idempotency_key is 8 to 80 characters and may contain letters, numbers, and . _ : -.',
          'The patient sees the organisation name as the notice title, then this title and body. The notice is stored in the CareMate inbox and pushed when the phone has a registered device.',
          'push is sent, skipped, failed, or already_sent. skipped means the inbox row was saved and this phone has no push token. The same idempotency key records the notice once.',
          'The patient grants Notifications from the connection screen in CareMate before this call can succeed.',
        ]}
      />

      <Endpoint
        method="GET"
        path={`${root}/platform-emergency?patient_id=`}
        summary="Read the emergency profile a connected patient has shared with this organisation."
        request={`curl -s '${root}/platform-emergency?patient_id=<id from the list>' \\
  -H 'apikey: <anon key>' \\
  -H 'Authorization: Bearer <access_token>'`}
        response={`{
  "patient_id": "123456789012",
  "emergency_profile": {
    "blood_group": "O+",
    "allergies": ["Penicillin"],
    "conditions": ["Asthma"],
    "insurance_provider": "NHIS",
    "emergency_contacts": [
      { "name": "Grace Hopper", "phone": "+2348000000000", "relationship": "Sister" }
    ]
  }
}`}
        notes={[
          'Uses the same patients:read token. The patient must have granted Emergency profile on this connection.',
          'emergency_profile is null when the grant exists and the patient has not saved a profile yet.',
          'The response includes blood group, allergies, conditions, insurance, and emergency contacts. It leaves out medications, notes, documents, and the clinical chart.',
        ]}
      />

      <Endpoint
        method="POST"
        path={`${root}/platform-messages`}
        summary="Send one message into the organisation thread with a connected patient."
        request={`curl -s -X POST '${root}/platform-messages' \\
  -H 'apikey: <anon key>' \\
  -H 'Authorization: Bearer <access_token>' \\
  -H 'Content-Type: application/json' \\
  -d '{"patient_id":"<id from the list>","subject":"Lab result","body":"Your result is ready to discuss.","idempotency_key":"lab-2026-12-11"}'`}
        response={`{
  "message": "recorded",
  "push": "sent"
}`}
        notes={[
          'body is 1 to 2000 characters. subject is optional and at most 80 characters. idempotency_key is 8 to 80 characters and may contain letters, numbers, and . _ : -.',
          'The patient sees the organisation name on the existing Messages thread and can reply there. The same thread is visible to staff in Care Portal. The push says the organisation sent a new message and does not include the message text.',
          'message is recorded or already_sent. The same idempotency key records the message once. push is sent, skipped, failed, or already_sent.',
          'The app needs messages:write. Messaging is allowed on an approved connection, and the patient can revoke it.',
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Errors</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldList
            rows={[
              ['400', 'The JSON is invalid or a field is missing or too long.'],
              ['401', 'The client credentials or access token is missing or invalid.'],
              ['403', 'The app cannot perform this call, the organisation is not verified, or the patient has not granted the consent this call needs.'],
              ['404', 'That patient is not an approved connection of this organisation.'],
              ['405', 'The HTTP method is not supported for this path.'],
            ]}
          />
        </CardContent>
      </Card>
    </PageShell>
  );
}

function Endpoint({
  method,
  path,
  summary,
  request,
  response,
  notes,
}: {
  method: string;
  path: string;
  summary: string;
  request: string;
  response: string;
  notes: string[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <span className="mr-2 font-mono text-sm text-primary">{method}</span>
          <span className="text-base">{summary}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="break-all font-mono text-xs text-muted">{path}</p>
        <pre className="overflow-x-auto rounded-lg bg-brand-navy px-4 py-3 text-xs leading-relaxed text-white">
          {request}
        </pre>
        <pre className="overflow-x-auto rounded-lg border border-border bg-surface-muted px-4 py-3 text-xs leading-relaxed">
          {response}
        </pre>
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function FieldList({ rows }: { rows: Array<[string, string]> }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-2 sm:grid-cols-[9rem_1fr] sm:gap-4">
          <dt className="font-mono text-xs text-foreground">{label}</dt>
          <dd className="text-sm text-muted">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Code({ children }: { children: string }) {
  return <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs">{children}</code>;
}
