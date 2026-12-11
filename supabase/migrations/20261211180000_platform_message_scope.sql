-- An app may send organisation messages only after an owner turns on
-- messages:write. The patient gate remains the existing messaging consent.
-- The same idempotency key from one app records one message.

alter table public.organization_platform_apps
  drop constraint if exists organization_platform_apps_scopes_check;

alter table public.organization_platform_apps
  add constraint organization_platform_apps_scopes_check
  check (
    scopes in (
      'patients:read',
      'patients:read notifications:write',
      'patients:read messages:write',
      'patients:read notifications:write messages:write'
    )
  );

create unique index if not exists message_messages_platform_idempotency_uidx
  on public.message_messages ((metadata->>'app_id'), (metadata->>'idempotency_key'))
  where metadata->>'source' = 'platform'
    and coalesce(metadata->>'app_id', '') <> ''
    and coalesce(metadata->>'idempotency_key', '') <> '';
