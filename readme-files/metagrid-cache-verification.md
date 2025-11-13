# Metagrid Cache Verification Guide

This guide explains how to manually verify that Metagrid person/provider caching, TTL/LRU eviction, and pre-warming behave as intended. It focuses ONLY on the Metagrid integration (`PersonService`, `MetagridComponent`).

---
## 1. What Is Cached

| Cache | Location | Key Format | Contents | TTL | Max Size | Eviction |
|-------|----------|-----------|----------|-----|----------|----------|
| Persons per GND+lang | `PersonService.gndRequestCache` | `${gnd}:${lang}` | `Observable<Person[]>` wrapped with timestamps | 45 min | 150 entries | LRU (least recently accessed) |
| Providers list | `PersonService.providersCache$` + `providersBySlug` | Single observable | Array of `ProviderDetail` | 24h (implicit; not actively evicted now) | 1 | Re-fetched on failure |

Pre-warm calls (`preWarmPersons`) proactively place fresh entries in the persons cache before the UI binds them.

---
## 2. Success Criteria

1. First time a GND appears → one network request to `/search`. Subsequent accesses within TTL → no additional request.
2. After invoking `preWarmPersons`, the subsequent subscription to `getPersons` should resolve nearly instantly (no new network request if still in-flight or already completed).
3. Expired entries (after TTL) trigger a new network request and refresh timestamps.
4. When cache size exceeds 150, least recently accessed entry is evicted (log shows eviction). New entry inserted.

---
## 3. Console Log Signals

The service logs these markers:
- Request start: `"[Metagrid API] Request →"` with `{ gnd, lang, url }`
- Cache hit (fresh): `"[Metagrid API] Cache hit"` with `{ gnd, lang, ageMs }`
- Cache expired: `"[Metagrid API] Cache expired"`
- Response success: `"[Metagrid API] Response ✔"`
- Response error: `"[Metagrid API] Response ✖"`
- Pre-warm start/completion: `"[Metagrid API] Pre-warm start"`, `"Pre-warm complete"`
- LRU eviction: `"[Metagrid API] Evicted LRU cache entry"`

Use these logs together with Network panel observations.

---
## 4. Verification Steps

### A. Verify Basic Caching
1. Open the application and navigate to a record that triggers `MetagridComponent`.
2. Open DevTools (F12) → Network tab → Filter by `api.metagrid.ch`.
3. Ensure "Disable cache" is OFF (to allow browser caching) but we still rely on our in-app logic.
4. First load: Observe one request per distinct GND to `/search?...query=<GND>`. Console shows `Request →` then `Response ✔`.
5. Re-open the same record or trigger component re-render (e.g. navigate away and back):
   - Expect NO new network request for the same GND within 45 minutes.
   - Console should show `Cache hit` entries for each GND.

### B. Verify Pre-Warm
1. In `MetagridComponent`, confirm `preWarmPersons` is called (log: `Pre-warm start`).
2. Before the UI finishes rendering, check Network panel: the `/search` requests may appear even before person links show—this is expected (warming).
3. Add a temporary `console.log` inside the subscription to `persons$` (already present) and note how quickly it logs after pre-warm.
4. Force a second subscription (e.g. re-open details). Should be instant with only `Cache hit` logs.

### C. Verify TTL Expiry
1. In DevTools Console, manually adjust time simulation (cannot change system clock easily). Instead, temporarily lower `PERSONS_TTL_MS` in code (e.g. to 5_000 ms) and rebuild.
2. Repeat steps from Section A. After waiting > TTL (e.g. >5 seconds with lowered TTL):
   - Trigger another access.
   - Expect `Cache expired` followed by a new `Request →` / `Response ✔` pair.
3. Restore TTL constant to original value afterward.

### D. Verify LRU Eviction
1. Temporarily set `PERSONS_MAX_ENTRIES` to a low number (e.g. 3) in `PersonService`.
2. Access 4 distinct GNDs sequentially (navigate between records or modify test data).
3. After inserting the 4th:
   - Console should log `Evicted LRU cache entry`.
4. Access the first GND again:
   - Because it was evicted, expect a new `Request →`.
5. Revert the max size to 150.

### E. Verify Error Path Cache Clearing
1. Simulate a failing request by temporarily altering the URL (e.g. append `&broken=true`) or use DevTools to block a domain.
2. Observe `Response ✖` and confirm no `Cache hit` for subsequent retry; a fresh `Request →` appears when unblocked.

### F. Verify Provider Labels Cached
1. Clear DevTools Network panel.
2. Reload app.
3. Observe single `GET https://api.metagrid.ch/providers` request early (log: `Fetching providers list`).
4. Navigate across multiple records: No further providers requests.
5. (Optional) Force failure by offline toggle; label fallback should use static map or slug.

---
## 5. Optional Instrumentation
To surface stats (`hits`, `misses`, `evictions`) at runtime, you can temporarily add:
```ts
// In a dev-only component or in MetagridComponent after persons subscription
console.table(this.personService.stats);
```
Run interactions and watch counts evolve.

---
## 6. Common Pitfalls
| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| Multiple requests for same GND each visit | `preWarmPersons` not invoked before subscription or TTL too short | Confirm preWarm call placement; inspect TTL constant |
| Evictions never logged | Cache size not exceeding threshold | Lower `PERSONS_MAX_ENTRIES` for test |
| Cache hit never shown | Logs stripped, or key mismatch (language differs) | Check `lang` consistency; ensure console logging enabled |
| Labels flicker / change late | Providers not fetched early | Ensure service constructed early (AppModule) |

---
## 7. Rollback Strategy
If unexpected behavior appears:
1. Comment out TTL + LRU logic (temporarily return early in `fetchPersonsForGnd` before age check).
2. Disable `preWarmPersons` calls (comment where invoked).
3. Re-test baseline to isolate regression.

---
## 8. Automation Hooks (Future Work)
You can wrap steps A–D with Cypress tests that:
- Intercept `/search` calls.
- Count number of calls per GND across navigations.
- Advance time via `cy.clock()` if TTL testing is needed (after refactoring TTL to use `Date.now()` injection for testability).

---
## 9. Summary
Follow sections A–D to validate that Metagrid caching yields single initial requests, instant repeat access via `Cache hit`, timely eviction, and graceful expiry refresh. Provider labels are resolved once and reused; person link rendering should be perceptibly immediate after pre-warming.

---
## 10. Reference Code Anchors
- `PersonService.fetchPersonsForGnd` → TTL/LRU + logging
- `PersonService.preWarmPersons` → proactive warming
- `MetagridComponent.ngAfterViewInit` → invocation of preWarm + subscription

End of Metagrid cache verification guide.
