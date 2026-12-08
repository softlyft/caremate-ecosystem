-- Surface claim verification on patient provider search.
-- Claimed orgs set provider_profiles.verification_status = 'verified'.
-- Name search and Nearby geo search are security definer and already granted to anon,
-- so guests and signed-in patients both see the flag without reading provider_profiles directly.

create or replace function public.search_providers_by_name(
  p_search text,
  p_type text default null,
  p_limit integer default 25
)
returns table (
  id text,
  name text,
  type text,
  address text,
  phone text,
  email text,
  latitude double precision,
  longitude double precision,
  distance_km double precision,
  attributes jsonb,
  organization_id uuid,
  location_id uuid,
  healthcare_service_ids jsonb,
  external_id text,
  source text,
  active boolean,
  last_ingested_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with params as (
    select
      nullif(trim(p_search), '') as search_filter,
      nullif(trim(p_type), '') as type_filter,
      least(greatest(coalesce(p_limit, 25), 1), 100) as row_limit
  )
  select
    p.id,
    p.name,
    p.type,
    p.address,
    p.phone,
    p.email,
    p.latitude,
    p.longitude,
    null::double precision as distance_km,
    coalesce(p.attributes, '{}'::jsonb) || jsonb_build_object(
      'verified',
      exists (
        select 1
        from public.provider_profiles pp
        where pp.organization_id = p.organization_id
          and pp.verification_status = 'verified'
      ),
      'is_verified',
      exists (
        select 1
        from public.provider_profiles pp
        where pp.organization_id = p.organization_id
          and pp.verification_status = 'verified'
      )
    ) as attributes,
    p.organization_id,
    p.location_id,
    p.healthcare_service_ids,
    p.external_id,
    p.source,
    p.active,
    p.last_ingested_at,
    p.deleted_at,
    p.created_at,
    p.updated_at
  from public.providers p
  cross join params
  where params.search_filter is not null
    and char_length(params.search_filter) >= 1
    and p.deleted_at is null
    and p.active = true
    and (params.type_filter is null or p.type = params.type_filter)
    and (
      p.name ilike '%' || params.search_filter || '%'
      or coalesce(p.address, '') ilike '%' || params.search_filter || '%'
    )
  order by
    case
      when lower(p.name) like lower(params.search_filter) || '%' then 0
      else 1
    end,
    p.name asc
  limit (select row_limit from params);
$$;

comment on function public.search_providers_by_name is
  'Live CareMate catalog name/address search (no geo). Overwrites attributes.verified from claim status; a catalog flag alone is not verified.';

create or replace function public.nearby_providers(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 25,
  p_type text default null,
  p_search text default null,
  p_limit integer default 100
)
returns table (
  id text,
  name text,
  type text,
  address text,
  phone text,
  email text,
  latitude double precision,
  longitude double precision,
  distance_km double precision,
  attributes jsonb,
  organization_id uuid,
  location_id uuid,
  healthcare_service_ids jsonb,
  external_id text,
  source text,
  active boolean,
  last_ingested_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with params as (
    select
      p_lat as lat,
      p_lng as lng,
      greatest(coalesce(p_radius_km, 25), 0.1) as radius_km,
      nullif(trim(p_type), '') as type_filter,
      nullif(trim(p_search), '') as search_filter,
      least(greatest(coalesce(p_limit, 100), 1), 200) as row_limit,
      greatest(coalesce(p_radius_km, 25), 0.1) / 111.0 as lat_delta,
      greatest(coalesce(p_radius_km, 25), 0.1) / (111.0 * greatest(cos(radians(p_lat)), 0.01)) as lng_delta
  ),
  ranked as (
    select
      p.id,
      p.name,
      p.type,
      p.address,
      p.phone,
      p.email,
      p.latitude,
      p.longitude,
      (
        6371 * acos(
          least(
            1.0,
            greatest(
              -1.0,
              cos(radians(params.lat)) * cos(radians(p.latitude))
                * cos(radians(p.longitude) - radians(params.lng))
                + sin(radians(params.lat)) * sin(radians(p.latitude))
            )
          )
        )
      ) as distance_km,
      coalesce(p.attributes, '{}'::jsonb) || jsonb_build_object(
        'verified',
        exists (
          select 1
          from public.provider_profiles pp
          where pp.organization_id = p.organization_id
            and pp.verification_status = 'verified'
        ),
        'is_verified',
        exists (
          select 1
          from public.provider_profiles pp
          where pp.organization_id = p.organization_id
            and pp.verification_status = 'verified'
        )
      ) as attributes,
      p.organization_id,
      p.location_id,
      p.healthcare_service_ids,
      p.external_id,
      p.source,
      p.active,
      p.last_ingested_at,
      p.deleted_at,
      p.created_at,
      p.updated_at
    from public.providers p
    cross join params
    where p.deleted_at is null
      and p.active = true
      and p.latitude is not null
      and p.longitude is not null
      and p.latitude between params.lat - params.lat_delta and params.lat + params.lat_delta
      and p.longitude between params.lng - params.lng_delta and params.lng + params.lng_delta
      and (params.type_filter is null or p.type = params.type_filter)
      and (
        params.search_filter is null
        or p.name ilike '%' || params.search_filter || '%'
        or coalesce(p.address, '') ilike '%' || params.search_filter || '%'
      )
  )
  select *
  from ranked
  where distance_km <= (select radius_km from params)
  order by distance_km asc
  limit (select row_limit from params);
$$;

comment on function public.nearby_providers is
  'Geo-page Nearby pins for mobile. Overwrites attributes.verified from claim status; a catalog flag alone is not verified.';

-- Detail screens can ask the same question without a search round-trip.
grant execute on function public.is_provider_org_verified(uuid) to anon;
