-- A patient grants `notifications` on a connection. Approving the connection
-- does not grant it, and the messaging consent does not count as this grant.
-- An app may send notices only after an owner also turns on notifications:write.

insert into public.consent_definitions (
  code,
  organization_id,
  source,
  fhir_scope,
  fhir_category,
  fhir_policy_rule,
  data_class,
  title,
  description,
  active
)
select
  'notifications',
  null,
  'system',
  'patient-privacy',
  jsonb_build_object(
    'coding',
    jsonb_build_array(
      jsonb_build_object(
        'system', 'http://terminology.hl7.org/CodeSystem/consentcategorycodes',
        'code', 'patient-privacy'
      )
    ),
    'text', 'Privacy Consent'
  ),
  'OPTIN',
  'notifications',
  'Notifications',
  'This organisation can send you notices in CareMate. You can revoke this anytime.',
  true
where not exists (
  select 1 from public.consent_definitions d
  where d.code = 'notifications' and d.organization_id is null
);

alter table public.organization_platform_apps
  drop constraint if exists organization_platform_apps_scopes_check;

alter table public.organization_platform_apps
  add constraint organization_platform_apps_scopes_check
  check (scopes in ('patients:read', 'patients:read notifications:write'));
