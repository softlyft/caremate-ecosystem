-- CareMate platform apps: credentials an organisation uses to call CareMate.
-- This is separate from organization_smart_clients, which stores an EHR-issued client.
-- The secret is stored only as a hash. The plaintext is returned once by the portal action.

create table public.organization_platform_apps (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.provider_organizations (id) on delete cascade,
  name text not null,
  client_id text not null,
  scopes text not null default 'patients:read',
  status text not null default 'active',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_platform_apps_name_check check (
    char_length(btrim(name)) between 2 and 80
  ),
  constraint organization_platform_apps_client_id_check check (
    client_id ~ '^cm_[A-Za-z0-9_-]{16,80}$'
  ),
  constraint organization_platform_apps_scopes_check check (scopes = 'patients:read'),
  constraint organization_platform_apps_status_check check (status in ('active', 'disabled')),
  constraint organization_platform_apps_name_unique unique (organization_id, name),
  constraint organization_platform_apps_client_id_unique unique (client_id)
);

create table public.organization_platform_app_secrets (
  app_id uuid primary key references public.organization_platform_apps (id) on delete cascade,
  secret_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_platform_app_secrets_hash_check check (secret_hash ~ '^[0-9a-f]{64}$')
);

create index organization_platform_apps_organization_id_idx
  on public.organization_platform_apps (organization_id);

drop trigger if exists organization_platform_apps_set_updated_at
  on public.organization_platform_apps;
create trigger organization_platform_apps_set_updated_at
  before update on public.organization_platform_apps
  for each row execute function public.set_updated_at();

drop trigger if exists organization_platform_app_secrets_set_updated_at
  on public.organization_platform_app_secrets;
create trigger organization_platform_app_secrets_set_updated_at
  before update on public.organization_platform_app_secrets
  for each row execute function public.set_updated_at();

alter table public.organization_platform_apps enable row level security;
alter table public.organization_platform_app_secrets enable row level security;

drop policy if exists "Org members read platform apps" on public.organization_platform_apps;
create policy "Org members read platform apps"
  on public.organization_platform_apps
  for select
  to authenticated
  using (
    public.is_provider_org_member(organization_id)
    or public.is_admin()
  );

drop policy if exists "Org managers insert platform apps" on public.organization_platform_apps;
create policy "Org managers insert platform apps"
  on public.organization_platform_apps
  for insert
  to authenticated
  with check (
    public.can_manage_provider_org(organization_id)
    or public.is_admin()
  );

drop policy if exists "Org managers update platform apps" on public.organization_platform_apps;
create policy "Org managers update platform apps"
  on public.organization_platform_apps
  for update
  to authenticated
  using (
    public.can_manage_provider_org(organization_id)
    or public.is_admin()
  )
  with check (
    public.can_manage_provider_org(organization_id)
    or public.is_admin()
  );

drop policy if exists "Org managers delete platform apps" on public.organization_platform_apps;
create policy "Org managers delete platform apps"
  on public.organization_platform_apps
  for delete
  to authenticated
  using (
    public.can_manage_provider_org(organization_id)
    or public.is_admin()
  );

drop policy if exists "Org managers manage platform app secrets"
  on public.organization_platform_app_secrets;
create policy "Org managers manage platform app secrets"
  on public.organization_platform_app_secrets
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.organization_platform_apps app
      where app.id = organization_platform_app_secrets.app_id
        and (
          public.can_manage_provider_org(app.organization_id)
          or public.is_admin()
        )
    )
  )
  with check (
    exists (
      select 1
      from public.organization_platform_apps app
      where app.id = organization_platform_app_secrets.app_id
        and (
          public.can_manage_provider_org(app.organization_id)
          or public.is_admin()
        )
    )
  );

grant select, insert, update, delete on public.organization_platform_apps to authenticated;
grant select, insert, update, delete on public.organization_platform_app_secrets to authenticated;
