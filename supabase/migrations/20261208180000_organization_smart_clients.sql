-- Per-organisation SMART on FHIR client. Care Portal stores the credentials the
-- EHR issued to that organisation. Connected patients can read the public
-- client id and FHIR base. The client secret stays on a separate table.

create table if not exists public.organization_smart_clients (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique
    references public.provider_organizations (id) on delete cascade,
  display_name text,
  fhir_base_url text not null,
  client_id text not null,
  scopes text not null default 'launch/patient openid fhirUser patient/*.rs',
  status text not null default 'active'
    check (status in ('active', 'disabled')),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organization_smart_clients_fhir_base_url_len
    check (char_length(fhir_base_url) between 12 and 500),
  constraint organization_smart_clients_client_id_len
    check (char_length(btrim(client_id)) between 1 and 200),
  constraint organization_smart_clients_scopes_len
    check (char_length(scopes) between 1 and 300)
);

comment on table public.organization_smart_clients is
  'SMART client registered for one provider organisation. Patients use it with PKCE; it is not a CareMate-wide app credential.';

create table if not exists public.organization_smart_client_secrets (
  organization_id uuid primary key
    references public.organization_smart_clients (organization_id) on delete cascade,
  secret text not null,
  updated_at timestamptz not null default now(),
  constraint organization_smart_client_secrets_len
    check (char_length(secret) between 1 and 500)
);

comment on table public.organization_smart_client_secrets is
  'Optional confidential-client secret. Readable only by organisation managers. CareMate Patient does not receive it.';

drop trigger if exists organization_smart_clients_set_updated_at on public.organization_smart_clients;
create trigger organization_smart_clients_set_updated_at
  before update on public.organization_smart_clients
  for each row execute function public.set_updated_at();

drop trigger if exists organization_smart_client_secrets_set_updated_at
  on public.organization_smart_client_secrets;
create trigger organization_smart_client_secrets_set_updated_at
  before update on public.organization_smart_client_secrets
  for each row execute function public.set_updated_at();

alter table public.organization_smart_clients enable row level security;
alter table public.organization_smart_client_secrets enable row level security;

drop policy if exists "Org members read smart clients" on public.organization_smart_clients;
create policy "Org members read smart clients"
  on public.organization_smart_clients
  for select
  to authenticated
  using (public.is_provider_org_member(organization_id));

drop policy if exists "Connected patients read active smart clients"
  on public.organization_smart_clients;
create policy "Connected patients read active smart clients"
  on public.organization_smart_clients
  for select
  to authenticated
  using (
    status = 'active'
    and exists (
      select 1
      from public.patient_provider_connections c
      where c.organization_id = organization_smart_clients.organization_id
        and c.patient_id = auth.uid()
        and c.status = 'approved'
    )
  );

drop policy if exists "Org managers insert smart clients" on public.organization_smart_clients;
create policy "Org managers insert smart clients"
  on public.organization_smart_clients
  for insert
  to authenticated
  with check (public.can_manage_provider_org(organization_id));

drop policy if exists "Org managers update smart clients" on public.organization_smart_clients;
create policy "Org managers update smart clients"
  on public.organization_smart_clients
  for update
  to authenticated
  using (public.can_manage_provider_org(organization_id))
  with check (public.can_manage_provider_org(organization_id));

drop policy if exists "Org managers delete smart clients" on public.organization_smart_clients;
create policy "Org managers delete smart clients"
  on public.organization_smart_clients
  for delete
  to authenticated
  using (public.can_manage_provider_org(organization_id));

drop policy if exists "Org managers manage smart client secrets"
  on public.organization_smart_client_secrets;
create policy "Org managers manage smart client secrets"
  on public.organization_smart_client_secrets
  for all
  to authenticated
  using (public.can_manage_provider_org(organization_id))
  with check (public.can_manage_provider_org(organization_id));

grant select, insert, update, delete on public.organization_smart_clients to authenticated;
grant select, insert, update, delete on public.organization_smart_client_secrets to authenticated;
