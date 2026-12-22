# Quote mail release

Backend: Apps Script production version 13 (rollback: version 10), same URL, executor and access. Live health confirms password-v1, transactional-v1, task-mail-v1 and quote-v1.

## Behavior
- Existing ES/EN/FR welcome retained; no welcome backfill.
- Authenticated request uses the server selection revision and verified own optical profile/email. Recipient is fixed to sales@innova-eyewear.com; the customer receives a separate message with the same PDF attachment.
- New private quotes table records the immutable selection and per-message provider state. Stable request IDs prevent automatic duplicate sends. PDF or uncertain delivery failures remain visible as pending; acceptance is not proof of inbox delivery.
- Thank-you page reads an authenticated own receipt. Missing/foreign receipts never claim success. Customer selection remains available.
- Requests are nonbinding, without prices, payment or a new commercial quantity minimum. Existing formal-order/download conditions remain unchanged.
- Private Portal access and existing audiences are unchanged. No internal Portal interface integration is claimed by this release.

## Validation
90 automated tests passed (account, quote, selection synchronization and five-brand routes). Google capture-only version 12 generated a real one-page PDF containing five fictitious brand references, correct accents and product/logo images; both messages were captured without delivery. Repeat request and account-isolation checks passed. Local desktop/mobile walkthrough reached the clearly marked simulated thank-you receipt. No real test emails, PDF deliveries or accounts were created.

## Operational limits
Actual inbox reception and a real customer submission remain untested, in accordance with the no-real-test-sends instruction. The receipt reflects MailApp acceptance, not delivery tracking. Ambiguous delivery is never resent automatically and requires staff follow-up in the private request register. No immediate-response SLA is asserted. The authorized team must decide and communicate its response timeframe.

## Rollback
Revert the frontend release or set quotes/config.js enabled:false. Restore Apps Script production version 10 if backend rollback is required. Preserve the private quotes table and any newly received requests; never delete customer records as part of rollback. No campaigns or inventory were changed.
