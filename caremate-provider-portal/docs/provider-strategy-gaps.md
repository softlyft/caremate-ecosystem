# Provider Platform — Strategy vs shipped gaps

Source: **CareMate Provider Platform Strategy v1.0** (`caremate-docs/CareMate Provider Platform Strategy.pdf`), compared to `caremate-provider-portal`, mobile provider engagement, catalog ingest, and Supabase. Captured **August 2026**; **updated 31 Aug 2026** after retiring portal Laboratory module in favor of Documents.

**8 December 2026.** The [Care Portal product principle](../../docs/care-portal-product-principle.md) supersedes the strategy where it places clinical operations in the portal. Scheduling, clinical registration, laboratory operations, pharmacy, clinical records, and clinical billing belong in CareMateEHR, CareMate LAB, or the organisation’s own system. The gap rows below remain a record of what shipped. They are not a backlog to deepen those workflows inside Care Portal.

## Headline

Strategy aims at a **modular Provider Platform** (core + lab / pharmacy / appointments first) so non-EHR practices can join the PHIN without CareMate becoming “another EHR.”

Core engagement spine is shipped. Portal now has a **module activation** surface and fuller **Appointments**. Lab workflows are handled via **Documents** (PDF sharing) — structured lab orders and extraction/mapping are deferred.

## Status legend

| Status | Meaning |
|--------|---------|
| Shipped | Matches strategy intent for MVP |
| Partial | Present but thinner than strategy |
| Gap | Expected by strategy roadmap, not built |
| Future (doc) | Explicitly later phase in strategy |

## Core Platform (strategy “every provider”)

| Capability | Status | Strategy intent | Today | Gap |
|------------|--------|-----------------|-------|-----|
| Patient Registry | Partial | Search, register, view CareMate profiles, link local IDs | Connected patients list + detail by CareMate ID | No provider-side patient create/search beyond connected CRM; no local record linking (left as-is by product choice) |
| Emergency Profile Access | Shipped | Allergies, conditions, meds, contacts, blood group with consent | FHIR Consent–aligned emergency grant; portal shows profile when consented | Meds not on emergency card; no emergency-workflow override path |
| Secure Messaging | Partial | DM, file sharing, notifications, care coordination → telemedicine later | Org threads + **Private Care Team** DMs + push; documents separate | Voice/video hours reserved on plans; telemedicine not started |
| Billing | Partial | Invoicing, payments, insurance claims | **Private Care Team** org plans (Paystack NGN; SoftLyft catalog) — separate from patient Premium | Clinical/insurance billing still Phase 3 |
| Document Management | Partial | Labs, imaging, referrals, discharge → longitudinal record with consent | Bidirectional document vault + signed URLs; labs share results as PDFs | No consent-gated longitudinal publish; no DocumentReference FHIR export; no structured lab extraction |

## Capability modules

| Capability | Status | Strategy intent | Today | Gap |
|------------|--------|-----------------|-------|-----|
| Appointments | Partial | Availability, scheduling, online booking, check-in, reminders | Portal: availability windows, staff schedule, request queue, check-in | Patient online booking / reminders; mobile create UI deferred |
| Laboratory | Partial | Order → sample → process → validate → report → notify → share | **Documents only** — lab orgs upload/share `lab_result` PDFs; prescriptions shared as documents | Structured orders, validation workflow, FHIR DiagnosticReport, analyzer integrations |
| Pharmacy | Gap | Rx, dispensing, inventory, refills | Catalog type only; Rx shared as documents | Entire pharmacy module (Phase 2) |
| Clinical Records | Future | Consults, diagnoses, notes, vitals, procedures | None in provider portal | Strategy future; portal MVP out of scope |
| Billing | Future | Invoicing, payments, insurance claims | Private Care Team org subscriptions shipped; no clinical claims | Strategy Phase 3 clinical billing |
| Inventory | Future | Med/lab stock, reorder, expiry | None | Strategy Phase 3 |
| Referrals | Gap | Referral network between providers | Activity spine only | Strategy Phase 3 |
| Telemedicine | Future | Video/voice, AI summaries | Messaging only | Strategy Phase 4 |
| Analytics | Partial | Provider insights module | Light engagement counters | No clinical/ops/financial reporting |
| Integrations | Partial | FHIR with existing EHRs; open APIs; marketplace | Inbound catalog ingest; FHIR publish-out stubbed | No live EHR FHIR exchange; Open APIs / marketplace |

## Platform mechanics

| Capability | Status | Strategy intent | Today | Gap |
|------------|--------|-----------------|-------|-----|
| Capability-based configuration | Partial | “What services?” → auto-enable modules | Catalog + Settings → Modules (`provider_org_modules`); core modules default ON | Auto-enable from org services; more modules on activate UI |
| FHIR resource generation | Partial | Workflows emit Appointment, Observation, DiagnosticReport, etc. | Catalog Org/Location/HealthcareService; Consent-shaped rows | No Encounter / Observation / DiagnosticReport from provider workflows yet |
| Staff / org ops | Partial | Roles, multi-site | RBAC + claim + mark-as-staff; multi-org switcher | Staff invite UI; deeper multi-location ops |

## Roadmap alignment (strategy)

| Phase | Intent | Notes |
|-------|--------|-------|
| **1** | Core + Appointments + Laboratory | Core partial; appointments portal-complete (mobile deferred); lab via Documents (structured workflow deferred) |
| **2** | Pharmacy, Clinical Records (initial), richer notifications | Not started as modules |
| **3** | Billing, Inventory, Referrals, advanced reporting | Not started |
| **4** | Telemedicine, remote monitoring, AI docs | Not started |
| **5** | Open APIs, marketplace, partner apps | Not started |

## What was strong at capture

- Bidirectional patient↔org connections with verified claim gate
- FHIR Consent–shaped emergency sharing (opt-in)
- Org messaging + staff DMs + push; shared document vault
- National catalog → Nearby discovery; website provider marketing/docs
- Positioning matches “not another EHR” — engagement channel, not clinical ops HMS

## Highest-impact remaining gaps

1. **Integrations** — system registration, SMART and FHIR configuration, and patient-confirmed external identity. CareMate Patient is the SMART client.
2. **Document purpose** — keep a defined engagement file share; stop treating the vault as the clinical record for a connected system.
3. **Appointment cleanup** — move operational scheduling, queue, and check-in out of Care Portal into CareMateEHR.
4. **Service → capability packing** — auto-activate engagement modules from catalog services, within the product principle.
5. **EHR FHIR integration path** — live exchange through the external integration contract, including CareMateEHR and CareMate LAB.

## Related docs

- [Modules](./modules.md)
- [Connections & consent](./connections.md)
- [Data model](./data-model.md)
- [Architecture](./architecture.md)
