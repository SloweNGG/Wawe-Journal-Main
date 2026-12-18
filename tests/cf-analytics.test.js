// Cloudflare Web Analytics loader in BaseHead: counts only on the live host, counts SPA navigations, loads once.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const SRC = fs.readFileSync('src/components/BaseHead.astro', 'utf8');

describe('cloudflare web analytics loader', () => {
  it('renders only when a token is set', () => {
    assert.match(SRC, /\{CF_BEACON_TOKEN && \(/);
  });
  it('loads only on wawejournal.com (no local or *.pages.dev counts) and only once', () => {
    assert.match(SRC, /if \(location\.hostname === 'wawejournal\.com' && !window\.__wwCfBeacon\)/);
  });
  it('counts in-app (SPA) navigations', () => {
    assert.match(SRC, /JSON\.stringify\(\{ token: cfBeaconToken, spa: true \}\)/);
  });
  it('privacy policy names the visit statistics', () => {
    const p = fs.readFileSync('src/pages/privacy.astro', 'utf8');
    assert.match(p, /Cloudflare Web Analytics/);
    assert.match(p, /Visit statistics:/);
  });
});
