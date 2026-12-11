# QA testing

Manual checklist for the Provider Portal MVP. Prefer a claimed org with a known catalog email and a mobile test user who has generated a CareMate Patient ID.

## Claim & login

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PP-01 | P0 | `/claim` with catalog contact email | Org matched; **6-digit code emailed** (never shown in UI/network) |
| PP-02 | P0 | Complete claim (code + password meeting complexity) | Signed in; owner membership; org profile **verified** |
| PP-03 | P0 | `/login` as claimed owner | Dashboard loads for that org |
| PP-04 | P1 | `/login` with Auth user but no membership | Blocked / no portal session |
| PP-05 | P0 | `/login?next=https://evil.example` | Lands on `/app/dashboard` (redirect allowlist) |
| PP-06 | P0 | `/forgot-password` unknown email | Generic success; no email sent |
| PP-07 | P0 | `/forgot-password` known member | Code emailed → verify → set complex password → login |
| PP-08 | P1 | Rapid re-request of claim/reset OTP | Throttled (~1/min; daily/IP caps) |

## Connections (portal)

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PP-10 | P0 | Connection requests → enter valid CareMate ID → send | Pending under **Awaiting patient** |
| PP-11 | P0 | Invalid / unknown CareMate ID | Clear error; no row |
| PP-12 | P0 | Patient-initiated pending appears under **Awaiting your review** | Approve works; patient moves to Connected patients |
| PP-13 | P0 | Reject inbound without reason | Blocked; reason required |
| PP-14 | P0 | Reject inbound with reason | Status rejected; `rejection_reason` set |
| PP-15 | P0 | Cancel outbound with reason | Pending cleared as rejected |
| PP-16 | P1 | Re-request same patient after decline | Error: multiple requests not allowed |
| PP-17 | P1 | Viewer role | Cannot send / approve / reject |

## Connections (mobile companion)

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PP-20 | P0 | Me → Connections | Hub with Connected providers + Provider connection requests |
| PP-21 | P0 | Nearby detail for **verified** claimed org, no prior row | Connect button visible; request creates pending |
| PP-22 | P0 | Nearby detail for **unverified** (no claim) org | Connect section / button hidden |
| PP-23 | P0 | Decline provider request with reason | Required reason; inbound list updates |
| PP-24 | P1 | After reject, open same provider detail | No Connect button; declined state may show |

## Patient ↔ payer (portal + mobile)

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PP-40 | P0 | `/payer/patients/requests` → valid CareMate ID → send | Pending under awaiting patient |
| PP-41 | P0 | Mobile: Me → Health Insurance Directory for **verified** payer | Connect visible; request creates pending |
| PP-42 | P0 | Mobile: unverified / unclaimed payer detail | Connect card hidden (no existing row) |
| PP-43 | P0 | Approved link → mobile connected list **Disconnect** | Confirm → removed; portal patients list updates |
| PP-44 | P0 | `/payer/patients` → disconnect approved patient | Connection ends; mobile list refreshes |

## Documents / messages / appointments (smoke)

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PP-30 | P1 | Upload document for connected patient | Stored; visible on patient detail in portal; success toast only (no `.reset` / null error); form clears |
| PP-30a | P0 | Same upload; patient has push registered + notifications on | Patient gets Expo push “New document”; bell inbox shows matching card after sync |
| PP-30b | P0 | Patient: Me → Documents after upload | Document listed; tap opens file |
| PP-31 | P0 | Messages → send to all connected | Threads created; patient inbox shows; push when device registered; UI shows success toast (not a `.reset` / null error) and form clears once |
| PP-31b | P0 | Patient replies in mobile thread | Message appears; portal thread reply works |
| PP-31c | P1 | Patient detail → Mark as staff | Membership created; Staff badge on patients list |
| PP-31d | P1 | Mobile: New message → search staff/patient by name or Patient ID | DM opens when chat matrix allows |
| PP-31e | P0 | Staff not on Private Care Team | Patient searches for that staff | Not messageable / cannot start DM |
| PP-31f | P0 | Staff added to Private Care Team within seats | Patient search + start DM | Succeeds when messaging consent present |
| PP-31g | P1 | Free org at 5 approved patients | Approve another connection | Blocked with plan upgrade error |
| PP-32 | P2 | Appointment request list | Status updates persist |

## Platform API

Contract: [Platform API](./platform-api.md). Use a **verified** org, an owner, and a mobile patient who is **approved** and connected only to that org for the happy paths. A second patient connected to a different org covers the not-found cases. Run the patient grant cases in [mobile QA §4c](../../caremate-mobile/docs/qa-test-cases.md#4c-connection-consents-platform-api) before PA-20, PA-30, and PA-40.

Base URL `{SUPABASE_URL}/functions/v1`. Every call sends `apikey: <anon key>`.

### Portal

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PA-01 | P0 | Unverified org, any role | Developer group is hidden. `/app/developer` says verification comes first. No app list. |
| PA-02 | P0 | Verified owner → Developer | **Apps** and **Docs**. Docs does not highlight Apps. An app detail page highlights Apps. |
| PA-03 | P0 | Owner → create an app | Client id and secret shown once. Secret is not shown again on refresh. |
| PA-04 | P0 | Replace secret, then exchange the old secret | `401` `Invalid client credentials`. The new secret issues a token. |
| PA-05 | P0 | Disable the app, then exchange the current secret | `403` `This app is disabled`. Enable restores token exchange. |
| PA-06 | P0 | Allow notifications, then allow messaging, then turn notifications off | Scope becomes `patients:read messages:write`. Messaging stays on. A new token is required to see the new scope. |
| PA-07 | P1 | Staff or viewer opens Apps and an app | Client id, scope, and sample requests are visible. Create, replace secret, enable, and the two allow buttons are absent. |
| PA-08 | P0 | Docs page | Lists token, patients, one patient, notice, emergency profile, and message, with the error table. Samples on an app match those six calls. |

### Token and patients

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PA-10 | P0 | `POST /platform-token` with `client_credentials`, JSON | `200`, `token_type` Bearer, `expires_in` 900, `scope` matches the app. |
| PA-11 | P1 | Same fields as `application/x-www-form-urlencoded` | Same `200` shape. |
| PA-12 | P0 | Unknown client id, and a known client with the wrong secret | Both `401` `Invalid client credentials`. |
| PA-13 | P0 | Omit `apikey`, or send the token as a Supabase user JWT on a platform route | Rejected. The platform bearer is the token from PA-10. |
| PA-14 | P0 | `GET /platform-patients` with a valid token | Only `approved` patients. Each row is public id, display name, `connection_status`, `grants`. No email, phone, date of birth, or user uuid. `truncated` is false under 100 patients. |
| PA-15 | P0 | `GET /platform-patients?patient_id=` with an id from PA-14 | `200` `patient` with the same fields. |
| PA-16 | P0 | Same call with an unknown id, a pending patient, a disconnected patient, and a patient approved only at another org | Each is `404` `Patient not found`. |
| PA-17 | P0 | Missing bearer, expired or altered bearer, `patient_id` shorter than 6 characters, `POST` to the patients path | `401`, `401`, `400`, `405` in that order. |
| PA-18 | P1 | Patient has revoked messaging and has granted notifications and emergency | `grants` contains `notifications` and `emergency`, and omits `messaging`. The list body still has no emergency fields and no messages. |

### Notice

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PA-20 | P0 | App scope is only `patients:read`. `POST /platform-notify` for a connected patient | `403` `This app cannot send notifications`. |
| PA-21 | P0 | Allow notifications, new token, patient has **not** granted Notifications. Device Settings notifications may be on. Messaging may be granted. | `403` `The patient has not allowed notifications`. No bell row. |
| PA-22 | P0 | Patient grants Notifications on the connection. Send title, body, and a fresh idempotency key. | `200` `inbox` `recorded`. Bell shows the **organisation name** as the title, then the title and body. The row is not in Home → Messages. |
| PA-23 | P0 | Phone has a push token / phone has none | `push` is `sent` or `skipped`. `skipped` still leaves the bell row. |
| PA-24 | P0 | Repeat PA-22 with the same idempotency key | `push` `already_sent`. One bell row. |
| PA-25 | P1 | Empty title, title over 80 characters, body over 240, idempotency key under 8 characters | Each `400`. No bell row. |
| PA-26 | P0 | Connected patient from PA-16 (unknown, other org, or not approved) | `404` `Patient not found`. |
| PA-27 | P1 | Turn notifications off, then call with the token that still contains `notifications:write` | `401` `Invalid access token`. |

### Emergency profile

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PA-30 | P0 | `patients:read` token. Connected patient has not granted Emergency profile. | `403` `The patient has not shared an emergency profile`. |
| PA-31 | P0 | Patient grants Emergency profile and has saved blood group, an allergy, and a contact | `200`. `emergency_profile` has `blood_group`, `allergies`, `conditions`, `insurance_provider`, `emergency_contacts` (`name`, `phone`, `relationship`). Values are readable text. No `v1:` envelope. No medications, genotype, notes, photo, or user id. |
| PA-32 | P1 | Grant exists, patient has no saved emergency profile | `200` and `emergency_profile` is `null`. |
| PA-33 | P0 | Patient revokes Emergency profile | `403` again. `GET /platform-patients?patient_id=` no longer lists `emergency` in `grants`. |
| PA-34 | P0 | Unknown or unconnected id | `404` `Patient not found`. |
| PA-35 | P1 | Missing `patient_id`, `POST` instead of `GET` | `400`, then `405`. |

### Message

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PA-40 | P0 | App cannot message (`messages:write` absent). Patient still has messaging from the approved connection. | `403` `This app cannot send messages`. No new thread row. |
| PA-41 | P0 | Allow messaging, new token. Patient has revoked messaging. | `403` `The patient has not allowed messaging`. |
| PA-42 | P0 | Patient allows messaging again. Send one body, optional subject, and a fresh idempotency key. | `200` `message` `recorded`. Home → Messages shows the organisation name. The body is the text that was sent. Staff see it on the same Care Portal thread. The bell does not gain a copy. Push text does not include the body. |
| PA-43 | P0 | Patient replies in that thread | Reply appears in Care Portal on that thread. |
| PA-44 | P0 | Repeat PA-42 with the same idempotency key | `message` `already_sent`. One message in the thread. |
| PA-45 | P1 | Empty body, body over 2000 characters, subject over 80 characters | Each `400`. |
| PA-46 | P0 | Unknown or unconnected id | `404` `Patient not found`. |
| PA-47 | P1 | Turn messaging off and call with the previous token | `401` `Invalid access token`. Notifications scope, if still on, still sends notices. |

### Outside this API

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PA-50 | P0 | Patient has granted Health timeline | `grants` may include `health_timeline`. No platform call returns timeline events. |
| PA-51 | P1 | Attempt to send one body to every connected patient, open a direct message, or read message history | No such call. PA-42 addresses one `patient_id` only. |

## Private Care Team billing

| ID | Priority | Steps | Expected |
|----|----------|-------|----------|
| PP-50 | P0 | SoftLyft admin → Provider plans | Edit Basic/Pro monthly/yearly NGN amounts + limits |
| PP-51 | P0 | Care Portal → Settings → Billing → Basic monthly | Paystack checkout; after webhook, entitlements show Basic |
| PP-52 | P1 | Website `/providers/pricing` | Distinct from consumer `/pricing`; monthly/yearly toggle; Care Portal CTAs |

## Related

- [Connections](./connections.md)
- [Messaging](./messaging.md)
- [Platform API](./platform-api.md)
- [Development](./development.md)
- Mobile Nearby / Me notes: [`../../caremate-mobile/docs/provider-model.md`](../../caremate-mobile/docs/provider-model.md)
