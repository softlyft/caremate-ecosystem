import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { isCarePortalNavItemActive, type CarePortalNavItem } from '@/lib/care-portal-nav';

const apps: CarePortalNavItem = {
  href: '/app/developer',
  label: 'Apps',
  icon: (() => null) as unknown as CarePortalNavItem['icon'],
  excludePrefix: '/app/developer/docs',
};

const docs: CarePortalNavItem = {
  href: '/app/developer/docs',
  label: 'Docs',
  icon: apps.icon,
  match: 'exact',
};

describe('developer nav active state', () => {
  it('keeps Apps active on an app page and Docs active on the reference', () => {
    assert.equal(isCarePortalNavItemActive('/app/developer', apps), true);
    assert.equal(isCarePortalNavItemActive('/app/developer/app-id', apps), true);
    assert.equal(isCarePortalNavItemActive('/app/developer/docs', apps), false);
    assert.equal(isCarePortalNavItemActive('/app/developer/docs', docs), true);
    assert.equal(isCarePortalNavItemActive('/app/developer', docs), false);
  });
});
