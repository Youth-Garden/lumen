# QA Note: EXP-05-FE AC-423–AC-425 and AC-428

Date: 2026-12-30  
Scope: targeted live API/DB checks against the isolated local containers only.  
Environment: Postgres `127.0.0.1:55432` (`lumen_complete`), Redis `127.0.0.1:56379`; the repository E2E harness created and dropped disposable `lumen_test_<uuid>` databases. No product code was changed and no shared/system data was used.

## Container availability

Command:

```powershell
Test-NetConnection 127.0.0.1 -Port 55432
Test-NetConnection 127.0.0.1 -Port 56379
Test-NetConnection 127.0.0.1 -Port 8080
docker ps --format '{{.Names}} {{.Ports}} {{.Status}}'
```

Outcome: Postgres and Redis were reachable and healthy. No standalone API was listening on port 8080; the checks below used the repository's in-process Nest/Fastify HTTP app (`createTestApp`) against disposable databases, which is the available local API path.

## AC-423 — forecast/queue consistency and one count per word

Command:

```powershell
$env:TEST_DATABASE_URL='postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete'
pnpm.cmd exec jest --config ./test/jest-e2e.json --runInBand test/study.e2e-spec.ts -t 'AC-423|AC-153, AC-425'
```

Outcome: PASS. `Study (e2e)` passed; 2 tests passed and 11 were skipped. The AC-423 test observed the due queue and forecast today count agreeing, then confirmed the reviewed word moved from REVIEW to AHEAD. The test fixture uses the same word in multiple folders and verifies it is returned once.

## AC-424 — local-time bucketing at 23:30 and 00:30

Command:

```powershell
pnpm.cmd test -- --runInBand src/contexts/vocabulary/domain/memory/__tests__/study-forecast.spec.ts
```

Outcome: PASS. `study-forecast.spec.ts`: 1 suite, 5 tests passed, including the AC-424 boundary case for 23:30/00:30 local dates.

## AC-425 — hidden-folder exclusion

Command (same live E2E run as AC-423):

```powershell
$env:TEST_DATABASE_URL='postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete'
pnpm.cmd exec jest --config ./test/jest-e2e.json --runInBand test/study.e2e-spec.ts -t 'AC-423|AC-153, AC-425'
```

Outcome: PASS. The AC-425 scenario created a second private folder owned by another disposable user, attempted to review its word as the QA learner, and received `WORD_NOT_AVAILABLE`; no hidden-folder word was counted or exposed.

## AC-428 — 5,000-word forecast latency

A temporary QA-only E2E probe created 5,000 words, one visible flashcard and one REVIEW memory state per word in the disposable database, then called `GET /api/vocabulary/study/forecast` five times through the in-process HTTP app. The probe was deleted after execution; its disposable database was dropped by the harness.

Command used:

```powershell
$env:TEST_DATABASE_URL='postgresql://lumen:lumen_local@127.0.0.1:55432/lumen_complete'
pnpm.cmd exec jest --config ./test/jest-e2e.json --runInBand test/qa-exp05-forecast.e2e-spec.ts --verbose
```

Measured API request times (ms): `108.93, 81.88, 89.76, 86.12, 93.46`. Median: `89.76 ms`. Outcome: PASS; all five responses were HTTP 200 with seven forecast days, and median latency was below the 300 ms acceptance limit.

## Cleanup and files

The temporary probe was removed and the E2E harness dropped its disposable database. The only retained file from this QA task is this note; no push was performed.
