# Advertising strategy

[← Back to index](./README.md)

> **Status:** Per-slot banner ads shipped — house, sponsored (verified advertisers), and native AdMob. Admin picks **one source per slot** (`off | house | sponsored | admob`); there is **no cross-source fallback**.  
> Kill switches and campaign ops live in **caremate-admin-portal** (`/dashboard/ads`), not in the mobile app.

## Decisions (locked)

| # | Topic | Decision |
|---|-------|----------|
| 1 | Model | **One ad system, three sources** — house, sponsored, AdMob — each slot uses exactly one admin-selected source. |
| 2 | Per-slot mode | `off` → nothing · `house` → best eligible house banner or nothing · `sponsored` → best eligible verified-sponsor banner or nothing · `admob` → AdMob adaptive banner or nothing (free/guest + online + consent). |
| 3 | No fallback | If the selected source has no inventory or fails (e.g. AdMob load error), the slot stays **empty**. No waterfall. |
| 4 | Kill switches | Portal `ads.enabled` master switch + per-slot `ads.slots.<id>.mode`. Mobile reads synced remote config. |
| 5 | Offline | House + sponsored campaigns **sync into SQLite** and render offline. AdMob requires network and is skipped offline. |
| 6 | Premium | **AdMob-free** via entitlement. House and sponsored still allowed unless a future ads-free SKU is added. |
| 7 | Guests | May see house, sponsored, and AdMob per slot mode (subject to consent for AdMob). |
| 8 | Consent / tracking | Google UMP via `react-native-google-mobile-ads`; **non-personalized ads only** (`requestNonPersonalizedAdsOnly: true`). **No App Tracking Transparency** — do not set `userTrackingUsageDescription` / `NSUserTrackingUsageDescription`, and never call the ATT prompt. App Store Connect → App Privacy must declare **Does not track**. Never pass health signals into ad requests. |
| 9 | Kids / family | **No AdMob** on kid-related surfaces or when the active profile is a child (hard blocklist). |
| 10 | Labeling | Sponsored creative always shows **Sponsored**. House may use softer “From CareMate” labeling. |
| 11 | Build | AdMob requires a **dev client / EAS build** (not Expo Go). Store data-safety declarations must list ads. |
| 12 | Frequency caps | Counted **per campaign + slot** per local day (not campaign-global), so one campaign on many slots is not exhausted by Home alone. |
| 13 | Catalog sync | Ad catalog pulls at **app bootstrap** (with articles/tips) and via sync handler `ad_catalog`, then invalidates TanStack Query `ads` keys. |

---

## Tiers

| Tier | Source | Who pays | Role |
|------|--------|----------|------|
| **1 — House** | CareMate | Free | Feature promos, health campaigns, educational CTAs. |
| **2 — Sponsored** | Verified hospitals, pharmacies, labs, NGOs, HMOs, public-health orgs | Paid | Requires verified `ad_advertisers` row linked on campaign. |
| **3 — AdMob** | Google AdMob | Network fill | Only when slot mode is `admob` and user is free/guest with consent + connectivity. |

---

## Slots (v1 placements)

| Slot id | Surface | Default seed mode |
|---------|---------|-------------------|
| `home.tips` | Home — after daily health tip | `house` |
| `home.feed` | Home — after featured articles (before nearby) | `house` |
| `learn.list` | Learn tab — after featured article, before “All topics” | `house` |
| `learn.article_header` | Article detail — immediately before body card | `house` |
| `learn.article_footer` | Article detail — immediately after body card (before Read full CTA on news) | `house` |
| `nearby.list` | Nearby list — after type filters | `house` |
| `nearby.provider` | Provider detail — before contact card | `house` |
| `pregnancy.timeline` | Pregnancy Tracker — before the timeline/progress card | `house` |
| `pregnancy.footer` | Pregnancy Tracker — before the "Update due date" CTA | `house` |
| `period.week` | Period Tracker — before the "This week" calendar | `house` |
| `period.footer` | Period Tracker — before the "Log period days" CTA | `house` |

Every slot supports the same four portal modes: `off`, `house`, `sponsored`, and `admob`. Default seed mode is `house` for new slots; switch to `off` or any other mode in `/dashboard/ads`.

Slots are registered in mobile (`AD_SLOTS` in `src/domains/ads/types.ts`) and portal (`caremate-admin-portal/src/domains/ads/constants.ts`). **Source per slot** comes from portal remote config (`ads.slots.<id>.mode`).

### Hard blocklist — no ads ever

| Surface | Reason |
|---------|--------|
| Emergency profile / QR / lock-screen emergency | Safety-critical |
| Active **child** profile contexts | Play Families / kids-policy risk |
| Auth, onboarding, password recovery | Conversion / trust |

Portal cannot override the hard blocklist. Mini-app tracker slots (`pregnancy.*`, `period.*`) are **not** blocklisted — they use the same resolver and mode picker as Home, Learn, and Nearby.

---

## Mobile implementation

| Piece | Path |
|-------|------|
| Types / defaults | `src/domains/ads/types.ts` |
| Resolver | `src/domains/ads/resolver.ts` |
| Repository (SQLite + pull/push) | `src/domains/ads/repository.ts` |
| Hook | `src/domains/ads/hooks.ts` → `useAdForSlot` |
| Consent / UMP | `src/domains/ads/consent.ts` |
| AdMob unit IDs | `src/domains/ads/admob-config.ts` |
| Slot UI | `src/features/ads/AdSlot.tsx` (catalog) · `AdMobBanner.tsx` |
| Unit tests | `src/domains/ads/__tests__/resolver.test.ts` |
| Plugin / app IDs | `app.config.ts` + `react-native-google-mobile-ads` |

### Catalog banner UI

House and sponsored creatives render as gradient promo cards (blue palette): soft wash, accent bar, “Ad · …” badge pill, optional thumbnail / icon, solid CTA. AdMob banners sit in a matching rounded shell.

### Empty slots

`AdSlot` returns `null` when the resolver finds nothing — no placeholder, no fallback creative.

---

## Resolution (per slot request)

```
Slot requested
  → Hard blocklist?                    → render nothing
  → Portal: ads.enabled off?           → nothing
  → Portal: slot mode off?             → nothing
  → mode house                         → eligible house catalog or nothing
  → mode sponsored                     → eligible sponsored + verified advertiser or nothing
  → mode admob
       → Premium signed-in?            → skip(`premium`) → nothing
       → offline / no consent / no unit id? → skip(reason) → nothing
       → AdMob adaptive banner
            → request logged
            → load success → impression
            → load failure → load_error(detail) → nothing
```

**Frequency caps** (house + sponsored): `countImpressionsToday(campaignId, slotId)` vs `frequency_cap_per_day`. Welcome house campaign is seeded with cap `4` **per slot**.

**Eligibility:** active campaign, placement for that `slot_id`, in-date window, country allow-list (if set), sponsored requires **verified** advertiser.

### Diagnostics (`ad_events`)

| `event_type` | When | `detail` |
|--------------|------|----------|
| `request` | BannerAd issues a fill request | — |
| `impression` / `click` | Successful load / open | — |
| `load_error` | SDK fail-to-load (incl. no-fill) | SDK message / code |
| `skip` | Resolver blocked AdMob before request | `premium` · `offline` · `consent_denied` · `missing_unit_id` · `slot_suppressed` |

Skips are logged **once per slot+reason per app session**. Load errors always log (and `console.warn`). Guests sync with `user_id = null` via the anon insert RLS policy.

---

## Sync & bootstrap

1. **Cold start (background):** after first paint, `AppProviders` pulls `adsRepository.pullFromRemote()` alongside articles and health tips, then invalidates `QUERY_KEYS.ads`.
2. **Background:** sync handler `ad_catalog` pulls config, advertisers, campaigns, creatives, placements.
3. **Events:** impressions/clicks/request/load_error/skip write local `ad_events` and enqueue `ad_events` for push.

If a slot looks empty after a portal/migration change, force sync or restart so SQLite picks up new placements and modes.

---

## Admin portal (`/dashboard/ads`)

| Control | Key / table | Effect |
|---------|-------------|--------|
| Master switch | `ads.enabled` | All ad UI off |
| Per-slot source | `ads.slots.<id>.mode` | `off` \| `house` \| `sponsored` \| `admob` |
| House campaigns | `ad_campaigns` (`source = house`) | CRUD + placements |
| Sponsored campaigns | `ad_campaigns` (`source = sponsored`) | Requires verified advertiser |
| Advertisers | `ad_advertisers` | Register (staff); verify/reject (admin only) |

Shared slot id list lives in `caremate-admin-portal/src/domains/ads/constants.ts` (not in `"use server"` action files — Next.js forbids non-async exports there).

Reporting separates events by `source` (`house`, `sponsored`, `admob`).

---

## Data model

**Cloud (Supabase):** `ad_remote_config`, `ad_advertisers`, `ad_campaigns`, `ad_creatives`, `ad_placements`, `ad_events` (nullable campaign/creative for AdMob; `ad_unit_id`; optional `detail`).

**SQLite (mobile):** mirrored catalog + local event outbox. AdMob has no creative cache. Drizzle migrations `0002` + `0003` + `0012` (`detail`).

### Supabase migrations (order)

| Migration | Purpose |
|-----------|---------|
| `20260716180000_ads_phase1.sql` | Tables, RLS, welcome house campaign + placements for `home.feed`, `learn.list`, `nearby.list` |
| `20260716190000_ads_slot_modes_sponsors.sql` | Slot modes, advertisers, nullable AdMob events |
| `20260716193000_ads_home_tips_slot.sql` | `home.tips` mode + welcome placement |
| `20260716194500_ads_article_header_slot.sql` | `learn.article_header` |
| `20260716200000_ads_nearby_provider_slot.sql` | `nearby.provider` |
| `20260716203000_ads_article_footer_slot.sql` | `learn.article_footer` |
| `20260717091500_ads_pregnancy_tracker_slots.sql` | `pregnancy.timeline` + `pregnancy.footer` |
| `20260717092500_ads_period_tracker_slots.sql` | `period.week` + `period.footer` |
| `20261127150000_ad_events_diagnostics.sql` | `request` / `load_error` / `skip` event types + `detail` |

Seed campaign id: `camp_house_welcome` (creative `cre_house_welcome`). New slots need both a **mode** row and a **placement** row or house mode will show nothing.

---

## AdMob configuration

IDs are chosen by **app env**, not `__DEV__` alone:

| Binary | `EXPO_PUBLIC_APP_ENV` | App ID (Info.plist / manifest) | Banner units |
|--------|----------------------|--------------------------------|--------------|
| Metro / local | `development` | Google sample | Google sample (unless force-live) |
| `main` TestFlight / sideload APK | `testflight` / `development` | Google sample | Google sample |
| `prod` App Store / Play | `production` | Live `EXPO_PUBLIC_ADMOB_APP_ID_*` (required — **no sample fallback**) | `EXPO_PUBLIC_ADMOB_BANNER_*` secrets |

### Store builds vs `__DEV__`

Play / App Store binaries are compiled with **`__DEV__ === false`**. Live banner units are used when `EXPO_PUBLIC_APP_ENV=production` (set on the `prod` CI environment). Metro / local JS keeps `__DEV__` true, so sample units are forced unless `EXPO_PUBLIC_ADMOB_FORCE_LIVE=1`. **`__DEV__` does not block store ads.**

`assert-production-mobile-env.sh` (store CI) refuses sample IDs, App IDs shaped like banner units (`…/…`), and `EXPO_PUBLIC_ADMOB_FORCE_LIVE` / `EXPO_PUBLIC_ADMOB_DEBUG_TOAST`.

### AdMob app readiness (Play / App Store link)

Google may **limit or withhold fill** until the AdMob app is linked to a supported store listing and passes app readiness review (often a few days). The SDK still receives requests; failures show up as `load_error` in `ad_events` / admin Ads stats. This is an AdMob account/state issue, not the CareMate `__DEV__` gate.

### Local isolation with live IDs

Metro sets `__DEV__`, which normally **always** forces Google’s sample banner unit — that is why non-prod test ads work even when live secrets are in `.env`. To exercise **live** units on a local device:

1. In gitignored `.env.local`: `EXPO_PUBLIC_APP_ENV=production`, live `EXPO_PUBLIC_ADMOB_APP_ID_*` (must use `~`, not `/`) + banner unit env vars, and `EXPO_PUBLIC_ADMOB_FORCE_LIVE=1`.
2. `npx expo prebuild --clean` so the native App ID is live (unit ID alone is not enough). Android-only: leave iOS App ID empty under force-live.
3. `npx expo run:ios` / `run:android` (not Expo Go). Portal: one slot → `admob`; free/guest + online.
4. Read the on-device debug caption / failure toast (`request` / `loaded` / `load_error`). Do not click live ads; register a test device in AdMob if iterating.
5. When finished: remove `FORCE_LIVE`, restore `EXPO_PUBLIC_APP_ENV=development`, re-prebuild. **Never** ship force-live or `EXPO_PUBLIC_ADMOB_DEBUG_TOAST` to store CI.

Failure toast appears for `__DEV__`, force-live, or `EXPO_PUBLIC_ADMOB_DEBUG_TOAST=1` only — not for normal store users (no-fill would spam).

### GitHub secrets

**`main` / TestFlight:** set **nothing** for AdMob. Google sample app + banner IDs are baked in. Do **not** put live AdMob IDs on the `development` environment.

**Git branch `prod` (App Store / Play):** add live IDs on GitHub Environment **`production`**. `app.config.ts` and `assert-production-mobile-env.sh` **fail the build** if app IDs or banner units are missing or still Google sample IDs. You need **14 secret names** but only **4 unique values**:

| Secret | Unique value? |
|--------|----------------|
| `EXPO_PUBLIC_ADMOB_APP_ID_ANDROID` | Yes — Android app ID |
| `EXPO_PUBLIC_ADMOB_APP_ID_IOS` | Yes — iOS app ID (cannot share the Android ID) |
| `EXPO_PUBLIC_ADMOB_BANNER_UNIT_IOS` | Yes — iOS banner unit (used for every iOS slot) |
| `EXPO_PUBLIC_ADMOB_BANNER_HOME_TIPS` | Android banner unit (paste the same ID into the other 10) |
| `EXPO_PUBLIC_ADMOB_BANNER_HOME_FEED` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_LEARN_LIST` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_LEARN_ARTICLE_HEADER` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_LEARN_ARTICLE_FOOTER` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_NEARBY_LIST` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_NEARBY_PROVIDER` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_PREGNANCY_TIMELINE` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_PREGNANCY_FOOTER` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_PERIOD_WEEK` | Same |
| `EXPO_PUBLIC_ADMOB_BANNER_PERIOD_FOOTER` | Same |

Google prefers a distinct banner unit per placement for reporting, but **one Android banner reused on every Android slot** and **one iOS banner reused on every iOS slot** is valid and enough for v1.

App IDs are wired via `app.config.ts` (run `npx expo prebuild` after changing them so the native manifest gets `APPLICATION_ID`). Pinned package: `react-native-google-mobile-ads@16.0.0` (Expo 57 / Kotlin 2.1).

### iOS — no ATT (Path A)

CareMate does **not** track users across apps. AdMob requests are NPA-only (`getAdMobRequestOptions`). Do **not** add `userTrackingUsageDescription` to the AdMob Expo plugin (that would inject `NSUserTrackingUsageDescription` and invite Guideline 5.1.2 rejection if no ATT prompt is shown). In App Store Connect → App Privacy, answer **Does not track**. The GMA SDK may still weak-link `AppTrackingTransparency`; without the purpose string and without calling the prompt, that is fine for Path A.

### app-ads.txt (store verification)

AdMob app verification crawls `https://getcaremate.com/app-ads.txt` (Play / App Store **developer website** must be that host). The file lives at [`caremate-website/public/app-ads.txt`](../../caremate-website/public/app-ads.txt) and ships with the marketing site Amplify deploy. After changing the publisher line, redeploy the website, confirm `curl -s https://getcaremate.com/app-ads.txt` returns `text/plain` with the AdMob snippet, then **Check for updates** in AdMob (can take up to ~24h).

---

## Premium interplay

| Entitlement | Ads behavior |
|-------------|--------------|
| Guest / Free | Full resolver per slot mode (house, sponsored, AdMob) |
| Standard / Family Premium | **No AdMob**; pregnancy & period mini-app slots should show **no ads** (planned); other slots follow portal catalog mode unless product narrows further |

Full plan matrix: [Premium & plans](./premium-and-plans.md).

---

## Troubleshooting empty slots

| Symptom | Likely cause |
|---------|--------------|
| Article header/footer or provider ad missing | Placement not seeded / not synced to device |
| Ads vanish after browsing Home | Older bug: campaign-global cap — fixed; ensure build includes per-slot caps |
| Portal `/dashboard/ads` 500 | `"use server"` file exporting non-async constants — keep constants in `constants.ts` |
| AdMob crash on Android | Missing AdMob app ID in native manifest — re-run prebuild |
| Slot mode house but nothing shows | No active campaign with a placement for that `slot_id` |
| No visible AdMob + unsure if requested | Check admin Ads stats: `request` / `load_error` / `skip`, or SQL `ad_events` where `source = 'admob'` |

---

## Related

| Doc / area | Link |
|------------|------|
| Premium & plans matrix | [Premium & plans](./premium-and-plans.md) |
| Env / AdMob IDs | [Configuration](./configuration.md) |
| Layout spacing (Home/Learn/Nearby) | [UI & Theme](./ui-and-theme.md#tab-spacing-rhythm) |
| Tab persistence | [Navigation](./navigation.md#bottom-tabs) |
| Premium / entitlements | [Features](./features.md) |
| Offline sync | [Sync Engine](./SYNC_ENGINE.md) |
| Admin portal | `caremate-admin-portal/docs/` |
| QA cases | [QA Test Cases](./qa-test-cases.md) (Ads section) |
| Roadmap | [Roadmap](./roadmap.md) |
