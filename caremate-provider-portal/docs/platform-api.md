# Platform API

A verified organisation creates an app in Care Portal and calls CareMate with that app’s client id and secret. The calls reach only patients with an **approved** connection to that organisation.

This is the organisation’s own integration (an EHR sender, a notice sender). It is separate from SMART on FHIR. Payers have no platform app. The clinical chart, documents, direct messages, and care-coordination rooms are not on this API.

The same reference is shown to signed-in managers at **Developer → Docs** (`/app/developer/docs`). Keep the two copies aligned.

## Who can configure an app

| Actor | Apps and Docs |
|-------|----------------|
| Organisation not verified | Developer group is hidden. Opening `/app/developer` shows that verification comes first. |
| Owner or administrator of a verified organisation | Create an app, replace the secret, enable or disable the app, allow notifications, allow messaging. |
| Staff or viewer of a verified organisation | Open Apps and Docs, copy the client id and the sample requests. Cannot create or change an app. |

An organisation can have 20 apps. The secret is shown once, stored only as a SHA-256 hash, and stops working as soon as it is replaced.

## Calling the API

Base URL: `{SUPABASE_URL}/functions/v1`

Every request sends the project anon key in the `apikey` header. The anon key identifies the project. The client secret, and then the access token, authorises the app. These functions do not accept a Supabase user JWT (`verify_jwt = false`).

| Call | Method and path | Token scope |
|------|-----------------|-------------|
| Token | `POST /platform-token` | — |
| Patients | `GET /platform-patients` | `patients:read` |
| One patient | `GET /platform-patients?patient_id=` | `patients:read` |
| Notice | `POST /platform-notify` | `patients:read` and `notifications:write` |
| Emergency profile | `GET /platform-emergency?patient_id=` | `patients:read` |
| Message | `POST /platform-messages` | `patients:read` and `messages:write` |

A token lasts 15 minutes (`expires_in` 900). `scope` is exactly one of:

- `patients:read`
- `patients:read notifications:write`
- `patients:read messages:write`
- `patients:read notifications:write messages:write`

An owner or administrator turns notifications and messaging on per app. Turning one off leaves the other in place. A token already issued keeps its old scope until it expires. The next call also checks the app’s current scope, so turning a permission off rejects that call immediately.

`patient_id` on every patient call is the public CareMate id (`profiles.patient_id`), 6 to 20 letters or numbers. Responses never include the Supabase user id.

## Token

`POST /platform-token`

JSON or `application/x-www-form-urlencoded`:

```json
{
  "grant_type": "client_credentials",
  "client_id": "<client id>",
  "client_secret": "<secret>"
}
```

```json
{
  "access_token": "<token>",
  "token_type": "Bearer",
  "expires_in": 900,
  "scope": "patients:read"
}
```

Later calls send `Authorization: Bearer <access_token>` plus the `apikey` header.

## Patients

`GET /platform-patients` lists at most 100 approved connections. `truncated` is true when more exist. Pending, rejected, cancelled, and disconnected patients are omitted.

```json
{
  "patients": [
    {
      "id": "123456789012",
      "display_name": "Ada Lovelace",
      "connection_status": "approved",
      "grants": ["messaging", "notifications"]
    }
  ],
  "truncated": false
}
```

`GET /platform-patients?patient_id=` returns the same object under `patient`. A patient who is not an approved connection of this organisation is not found, including a real CareMate id that belongs to another organisation.

`grants` lists active permit codes for this connection. `basic` is not a grant. A code in `grants` means the patient accepted that consent. It does not include the payload. `health_timeline` may appear here and has no read call yet.

The response has no email, phone, date of birth, address, or clinical record.

## Notice

`POST /platform-notify` requires `notifications:write` on the app and an active **Notifications** grant from the patient. The messaging grant and the phone’s Settings notification switch do not satisfy that grant.

```json
{
  "patient_id": "<id from the list>",
  "title": "Visit reminder",
  "body": "Your visit is tomorrow at 09:00.",
  "idempotency_key": "visit-2026-12-11"
}
```

| Field | Rule |
|-------|------|
| `title` | 1–80 characters |
| `body` | 1–240 characters |
| `idempotency_key` | 8–80 characters: letters, numbers, `.`, `_`, `:`, `-` |

```json
{ "inbox": "recorded", "push": "sent" }
```

The patient sees the **organisation name** as the notice title, then this title and body, in the CareMate bell. The notice is not a Messages thread and cannot be replied to. `push` is `sent`, `skipped`, `failed`, or `already_sent`. `skipped` means the bell row was saved and this phone has no push token. The same idempotency key records the notice once.

## Emergency profile

`GET /platform-emergency?patient_id=` uses `patients:read`. The patient must have an active **Emergency profile** grant. There is no separate app permission.

```json
{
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
}
```

`emergency_profile` is `null` when the grant exists and the patient has not saved a profile. The fields match the Care Portal emergency card: blood group, allergies, conditions, insurance, and emergency contacts. Medications, genotype, notes, photo, documents, and the clinical chart are omitted. Values are plaintext. A stored ciphertext envelope is never returned.

## Message

`POST /platform-messages` requires `messages:write` on the app and an active **messaging** grant. Approving a connection turns that grant on. The patient can revoke it. The call sends to **one** patient. It does not fan out to every connection.

```json
{
  "patient_id": "<id from the list>",
  "subject": "Lab result",
  "body": "Your result is ready to discuss.",
  "idempotency_key": "lab-2026-12-11"
}
```

| Field | Rule |
|-------|------|
| `body` | 1–2000 characters |
| `subject` | Optional, at most 80 characters |
| `idempotency_key` | Same shape as a notice |

```json
{ "message": "recorded", "push": "sent" }
```

`message` is `recorded` or `already_sent`. The text is stored encrypted on the existing organisation ↔ patient thread (`kind = org_patient`), with the organisation as the sender. The patient sees the organisation name under Home → Messages and can reply there. Staff see the same thread in Care Portal. The push says the organisation sent a new message, does not include the text, and does not add a bell row. `push` uses the same four values as a notice. The same idempotency key records one message.

Direct messages, care-coordination rooms, payer threads, and attachments are not available on this call.

## Errors

| Status | When |
|--------|------|
| 400 | JSON is invalid, or a field is missing, empty, or too long. `patient_id` is not 6–20 letters or numbers. |
| 401 | Client id or secret is missing or wrong. Access token is missing, expired, or invalid. The app was disabled or lost this permission after the token was issued. An unknown client and a wrong secret return the same body: `Invalid client credentials`. |
| 403 | Token exchange for a disabled app (`This app is disabled`) or an organisation that is no longer verified. A notice or message token lacks that permission (`This app cannot send notifications` / `This app cannot send messages`). The patient has not granted the consent this call needs. |
| 404 | That patient is not an approved connection of this organisation (`Patient not found`). |
| 405 | The HTTP method is not supported for this path. |
| 500 | The message or an encrypted emergency profile could not be sealed or read. The response does not contain ciphertext. |

Consent refusals:

| Call | 403 body |
|------|----------|
| Notice | `The patient has not allowed notifications` |
| Emergency profile | `The patient has not shared an emergency profile` |
| Message | `The patient has not allowed messaging` |

## What each grant allows

| Grant | How it turns on | What this API does with it |
|-------|-----------------|----------------------------|
| Connection | Approved connection | List and get return the public id, display name, and `approved`. |
| `messaging` | Automatic on approve; patient may revoke | Required to send a message. Listed in `grants`. Does not return message history. |
| `notifications` | Patient opts in on the connection | Required to send a notice. The device Settings switch is separate. |
| `emergency` | Patient opts in | Required to read the emergency profile. |
| `health_timeline` | Patient opts in, with a date window | Listed in `grants` only. No timeline call yet. |

## Operator notes

Functions: `platform-token`, `platform-patients`, `platform-notify`, `platform-emergency`, `platform-messages`. Deploy with `--no-verify-jwt`. Do not prune other functions in the same command.

Emergency reads and message sends decrypt or seal with the same `GATEWAY_MASTER_KEY` the Health Data Gateway uses. Set it as a function secret for that project. Do not commit it, and do not put the gateway URL in a partner request.

QA checklist: [QA testing](./qa-testing.md#platform-api). Patient-side grants: [mobile QA](../../caremate-mobile/docs/qa-test-cases.md#4c-connection-consents-platform-api).
