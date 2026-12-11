# Care Portal product principle

**Status:** Accepted product boundary. Settle this before the Integration Apps brief.
**Date:** 8 December 2026.

## Rule

CareMate Care Portal is an organisation onboarding, verification, engagement, and interoperability management platform. It establishes the relationship between a healthcare organisation and CareMate, and it holds the controls for connecting that organisation’s current or future healthcare systems to CareMate Patient.

Clinical record management, patient registration, encounters, laboratory operations, prescribing, specimen processing, clinical billing, and other healthcare operational workflows belong in the appropriate CareMate SaaS product or in the organisation’s own healthcare system.

Care Portal manages the configuration, authorisation, consent, discovery, and administration required for those connections. CareMate Patient reads clinical information through authorised integration interfaces.

## Product boundaries

| Product | Role |
|---|---|
| **CareMate Care Portal** | Organisation registration and verification, staff access, patient connections, consent, system registration, integration configuration, API credentials, patient engagement. |
| **CareMateEHR** | Clinical system: registration, appointments, encounters, consultations, diagnoses, prescriptions, clinical records, orders, hospital workflows. |
| **CareMate LAB** | Laboratory information system: registration, test orders, specimens, processing, verification, quality control, laboratory reports. |
| **CareMate Patient** | Personal and family health records, provider connections, SMART on FHIR authorisation, clinical data retrieval, patient–provider communication, notifications. |

The Care Portal coordinates relationships. The EHR and LIS operate the workflows. CareMate Patient is the patient’s mobile experience across those systems.

Supabase holds Care Portal identity, organisation relationships, configuration, and integration metadata. Medplum is the FHIR foundation for CareMateEHR and CareMate LAB where that product uses it. Those databases stay separate. Care Portal is not the clinical backend.

## Two onboarding journeys

Both journeys use the same verified organisation. They differ in who operates the clinical system.

**CareMate SaaS.** A clinic or laboratory with no suitable system registers and verifies in Care Portal, then selects CareMateEHR or CareMate LAB. CareMate provisions that product. The organisation runs clinical operations there. Patients connect from CareMate Patient through SMART on FHIR. Care Portal does not take over registration or laboratory management.

**Existing system.** Hospital A registers and verifies in Care Portal, then registers its EHR or LIS and its SMART and FHIR configuration. CareMate validates the endpoint. CareMate Patient is an authorised external client. The patient connects independently with SMART, and CareMate stores the external patient identity only after the patient confirms the chart the EHR returned. Hospital A keeps its own registry. CareMate does not create a second one for clinical operations.

CareMateEHR and CareMate LAB use this same external integration contract. Owning the software does not create a privileged shortcut into patient records.

## Integrations in Care Portal

Integrations is a primary Care Portal responsibility: healthcare system installations, links to provision CareMateEHR or CareMate LAB, SMART on FHIR configuration, FHIR endpoints and capabilities, integration applications and credentials, the notification API, and integration activity.

The portal configures the organisation’s integration. It does not grant itself access to every patient’s clinical record. For SMART, CareMate Patient is the client that starts patient-authorised access. The organisation configures its system. The EHR authorisation server runs the authorisation flow.

Platform Integration and External EHR Integration stay separate tracks under that section. They share the verified organisation, audit, and the notification inbox. They keep separate identity, connection, and permission models. See the integration-track decision recorded with this principle.

## Module direction

This is the disposition for a later cleanup. It is not a licence to delete shipped screens in passing.

| Existing functionality | Direction |
|---|---|
| Organisation registration and verification | Keep |
| Organisation profile and locations | Keep |
| Staff membership and portal roles | Keep |
| Patient connections | Keep. This is the CareMate relationship, not a clinical registry. |
| Consent management | Keep and extend for authorised sharing |
| Integration management | Build |
| Messaging | Keep as patient engagement. It is not clinical documentation. |
| Documents | Reduce. File sharing may stay for a defined engagement purpose. Clinical records for a connected EHR or LIS come through the integration. |
| Appointments | Remove operational scheduling, staff schedules, booking authority, queues, and check-in. Those belong to the EHR. A lightweight engagement entry may remain. |
| Patient registry | Keep the connected-patient list. Clinical registration belongs to the EHR or LIS. |
| Clinical analytics | Keep out |
| Laboratory operations | Keep out. Belongs to CareMate LAB or another LIS. |
| Provider subscription billing | Keep for CareMate platform subscriptions. Clinical billing stays out. |

## Current code this principle constrains

The portal already ships an Appointments module (availability, staff scheduling, request queue, check-in) and document types such as `lab_result`, `prescription`, and `imaging_report`. Those predate this boundary.

Leave them in place until a dedicated cleanup. Do not add scheduling, check-in, clinical registration, prescribing, specimen handling, or laboratory operations to Care Portal. Do not treat the document vault as the clinical record for a connected EHR or LIS.

Platform and partner APIs wrap organisation identity, connections, consent, engagement, and integration configuration. They do not expose the Supabase database or the Health Data Gateway.
