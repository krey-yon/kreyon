# Worked responses

These are fictional inputs for formatting practice. Use the structure only.
Replace every observation, date, command, and locator with evidence from the task.

## 1. Research with a decision

The user supplies a December 2026 research log and asks which plan covers
8,000 requests per month. The log lists 1 pricing query across 2 vendor sites,
3 distinct pages, and 1 excluded archive. The prices below are monthly.

| Plan | Requests/month | Price (USD) | Meets 8,000? | Evidence |
| --- | ---: | ---: | --- | --- |
| **Choose A** | 10,000 | 12 | Yes, 2,000 spare | [E1,E2,E4,E5] |
| B | 5,000 | 8 | No, 3,000 short | [E1,E3,E4] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | Need 8,000 requests/month | User brief, minimum capacity |
| E2 | A includes 10,000 for 12 USD/month | Supplied log, row 1 |
| E3 | B includes 5,000 for 8 USD/month | Supplied log, row 2 |
| E4 | A +2,000 and B −3,000 requests/month | E2 − E1 and E3 − E1 using request counts |
| E5 | December 2026, 1 query, 2 sites searched, 3 pages screened, 2 included, 1 archived page excluded | Supplied log, search summary and rows 1–3 |

## 2. Code change with partial verification

The user asks what changed and whether the patch passed. The test process
exited with code 1. The browser suite was outside this run.

| Result | Before | After | Evidence |
| --- | ---: | ---: | --- |
| **Unit suite failed** | 12/12 passed | 10/12 passed, 1 failed, 1 skipped | [E1,E2] |
| Retry limit | 2 attempts | 3 attempts | [E3] |
| Browser suite | 0 runs | Untested, 0 runs | [E4] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | 12 passed, 0 failed | `npm run test:unit` before patch, exit 0 |
| E2 | 10 passed, 1 failed, 1 skipped. Timeout assertion failed | `npm run test:unit` after patch, exit 1 |
| E3 | Retry limit changed from 2 to 3 | `git diff -- src/retry.ts`, line 18 |
| E4 | Only the 2 unit runs were requested and executed | User brief, test scope, and session command log |

## 3. Conflicting readings and missing evidence

The user asks for the production limit. Two supplied files disagree.

| Finding | Requests/min | Evidence |
| --- | ---: | --- |
| **Production limit** | unknown (need: active setting) | [G1] |
| Config contradicts runbook | 120 vs 60 | [E1,E2] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | Config sets 120 requests/min | `config/prod.yml:14` |
| E2 | Runbook lists 60 requests/min | `docs/limits.md:8` |
| G1 | Active value missing | Read `requests_per_minute` from the running service's effective config |

## 4. Zero baseline and rate change

The user supplies counts for 2 equal test windows and asks how errors changed.

| Metric | Run A | Run B | Change | Evidence |
| --- | ---: | ---: | --- | --- |
| Errors | 0 | 3 | +3, relative change undefined | [E1,E2,E3] |
| Error rate | 0/100 (0%) | 3/100 (3%) | +3 pp | [E1,E2,E4] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | 0 errors in 100 requests | User brief, run A |
| E2 | 3 errors in 100 requests | User brief, run B |
| E3 | +3 errors from a zero baseline | E2 − E1 = 3 − 0. Relative change requires division by 0 |
| E4 | +3 percentage points | (E2 rate − E1 rate) × 100 = (3/100 − 0/100) × 100 |

## 5. Compact progress update

The user asks how far a 4-file migration has progressed.

| Progress | Next action | Evidence |
| --- | --- | --- |
| 3 of 4 files migrated (75%) | Migrate `users.csv` | [E1] |

| ID | Observation | Source / locator |
| --- | --- | --- |
| E1 | 3 complete, 1 pending (`users.csv`). 3 ÷ 4 = 75% | `migration.log:1–4` |
