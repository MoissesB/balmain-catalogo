# HOME B2B/B2C — 28 December 2026

Authorization: Moisses approved publishing both HOME modes through Catalina at 21:49 Madrid. Scope: main HOME and explicit navigation context; no campaigns, customer data, backend, mail or Portal changes.

## Baseline and rollback
Pre-release production/frontend commit: 28dd8452e1ca9bc86a2f89d2acee5084e0d0aced. Revert this HOME release commit to restore it; no data migration or backend deployment is involved.

## Public entries
- B2B ES: https://innova-boutique.com/?lang=es&mode=b2b
- B2B EN: https://innova-boutique.com/?lang=en&mode=b2b
- B2C ES: https://innova-boutique.com/?lang=es&mode=b2c
- B2C EN: https://innova-boutique.com/?lang=en&mode=b2c

## Implementation and impact
One inventory and one HOME document with explicit query-driven rendering; legacy root remains B2B. B2C changes the hero, navigation and supporting copy and hides professional selection/help. Account and quote bootstraps do not run in B2C HOME. No account sessions are created, transferred or cleared by the HOME controller. A separate per-tab navigation key retains mode/language/campaign only, for eight hours, to recover context when a trusted external catalogue returns through a legacy HOME link without mode. Explicit mode always wins, and the recovered URL is made explicit. Existing brand gates are unchanged.

Shared navigation preserves explicit destination mode, language, route/hash, variant and existing destination campaigns; missing campaign values propagate only between the local HOME and five catalogue paths. External links/assets are not modified. No extra GA4 or Pixel initialization is introduced. Existing root canonical is retained; these are two rendered views, not two separately indexed documents. Initial shared HTML still contains professional fallback copy; a JavaScript-capable renderer sees visitor copy in B2C. Search indexing and real ad attribution are not proven by a navigation test.

## QA
28 automated checks passed: five-brand URL/filter/variant/campaign/return continuity in ES/EN and both modes, external/asset exclusions, explicit destination precedence, existing timed B2B gates and native route preservation. Local browser test on isolated loopback origin with empty account state: B2C ES/EN, mobile 390x844 and desktop; no account bootstrap, no visible professional controls. B2B retains professional copy and anonymous selection is blocked. Local mail transport and analytics were disabled. No real accounts or emails were created.

Public verification after the authorized release is recorded in Trello O44WH1Yr. GA4/Pixel configuration remains unchanged; campaign dashboards, permissions, spend and conversions were not modified or independently audited in this release.
