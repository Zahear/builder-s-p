# BUILDERS launch verification

Status: **not verified; production launch blocked**
## Local evidence recorded

| Check | Result | Limit |
|---|---|---|
| Automated test suite | 18 passed, 0 failed | Covers PGlite migrations/RLS/content and project/certification-link visibility/task college and assigned-task query scope/auth audit functions, task-owner/approver permission helpers, CSRF comparison, CSV/XLSX parser edge cases, and the browser page-registry reference check; no end-to-end API journeys against PostgreSQL. |
| Dependency audit | Post-change audit could not complete | DNS lookup for registry.npmjs.org failed. The last successful audit before latest changes reported 0 vulnerabilities; rerun when network access is available. |
| JavaScript syntax | src/server.js, public/app.js, and src/security.js pass node --check | Does not exercise browser behavior or route SQL. |
| Migration coverage | PGlite applies all SQL migrations, including publication catalog, task ownership/approval, auth audit functions, content edit timestamps, catalog outcomes/status, and project/certification links | Managed PostgreSQL 17, runtime grants, and production migration remain unverified. |
| Local production-like services | Not available | Docker, `psql`, `pg_dump`, `pg_restore`, and browser automation are not installed in this environment. |
| Required deployment configuration | Not present in this environment | Database, SMTP, session/tenant secrets, and approved privacy notice configuration were not set. No secrets were read or shown. |


## Product and content

- [ ] Apply the approved source order: leadership decisions, Website Master Plan, Campus Team Blueprint, Requirements Summary, then technical recommendations; review any conflicts in the Comprehensive Project Specification against that order.
- [ ] Complete visual review of all pages of the source PDFs; the Comprehensive Specification pages were rendered during this continuation, but full visual review of all source documents is not complete.
- [ ] Confirm the Campus Ambassador / College Admin relationship.
- [ ] Populate genuine programme, project, certification and partner records; verify partner names, logos and wording permissions. Public content forms save unpublished drafts; publishing requires explicit Main Admin confirmation.
- [ ] Replace privacy, terms, refund, and cookie placeholders only after legal review and leadership approval; do not publish draft policy text.
- [ ] Add actual BUILDERS controller/business details and a verified contact route where required.
- [ ] Confirm registration data collection, privacy notice, consent wording/version, and consent-record retention.
- [ ] Confirm a cookie-consent treatment, including disclosure for the required session cookie and no non-essential tracking before consent.
- [ ] Confirm student retention period, correction/deletion request workflow and the final access matrix.
- [ ] Decide how registration handles under-18 students before accepting real student data.
- [ ] Confirm legal hosting location, applicable privacy requirements and data processor agreements.
- [ ] Check public copy against source documents; remove unsupported counts, partner claims, testimonials, and placeholder text.

## Identity and authorization

- [ ] Verify college-email link delivery, expiry, replay rejection and pending-approval behavior using the production SMTP provider.
- [ ] Verify College Admin approval against approved college records; email verification alone must not activate a student.
- [ ] Verify password hashing, reset-link expiry/replay, session rotation and session invalidation.
- [ ] Verify that administrator accounts can only be created by Main Admin and cannot be registered publicly.
- [ ] Verify the visible source-tag field, privacy notice link, required registration consent, and consent-version audit record.
- [ ] Exercise registration anti-spam controls; rate limiting is present, but no separate bot challenge is configured.
- [ ] Test every role and permission at API and database levels, including direct URL/API requests.
- [ ] Test College A cannot read, insert, update, export or infer College B records across all tables and reports.
- [ ] Test Department Leads are restricted to their own campus department and cannot access private academic records.
- [ ] Test Team Lead powers are granted per user and per learning team.

## Data operations

- [ ] Run migration tests against the selected managed PostgreSQL version and the non-owner runtime role. The current local schema suite applies all migrations in PGlite; managed PostgreSQL remains unverified.
- [ ] Confirm RLS is enforced for the actual production roles and all tenant tables.
- [ ] Test CSV preview, malformed files, size limits, duplicate handling, transaction rollback and import audit history.
- [ ] Confirm imports never overwrite existing records and never modify source files.
- [ ] Test `.xlsx` archive-size limits, malformed workbooks, formula cells, duplicate rows, and transaction rollback against the live database.
- [ ] Configure automated daily backups and complete a restore test in an isolated environment.
- [ ] Confirm logs exclude passwords, reset tokens, verification tokens and unnecessary student data.
- [ ] Confirm data correction and deletion requests and retention cleanup procedures.
- [ ] Verify audit before/after values for profile, student approval, attendance, campus tasks, department requests/reports, general requests, decisions, events, public-content approval, team changes, imports and remaining mutations; confirm log redaction. Local code and database-function checks cover several workflows, but complete API journeys and production database verification have not run.
- [ ] Decide how legacy campus tasks without assigned owners or approvers may be reassigned; they remain read-only under the owner/approver-only edit rule.
- [ ] Verify the authenticated My Tasks API and owner/approver update journeys against PostgreSQL; local checks do not exercise the HTTP route.

## Operations and launch

- [ ] Configure separate development, staging and production environments and rotate bootstrap credentials.
- [ ] Configure SMTP, secure secret storage, HTTPS, database TLS, monitoring, alerting and incident response.
- [ ] Run dependency and security review, accessibility review, mobile review and end-to-end acceptance tests.
- [ ] Complete WCAG 2.2 AA keyboard, screen-reader, contrast, zoom, reduced-motion, and mobile checks; current CSS support is not a substitute for an audit.
- [ ] Verify the custom 404, favicon, metadata, social preview, sitemap, and robots rules on the selected production host.
- [ ] Verify production security headers, CSP, HTTPS/HSTS, database TLS, CORS behavior, error handling, and log redaction.
- [ ] Run cross-browser journeys for Student, Team Lead, College Admin, Department Lead, and Main Admin; test negative authorization cases and injection/CSRF attempts.
- [ ] Review approved content and legal pages on staging.
- [ ] Obtain final BUILDERS leadership launch approval.
- [ ] Only then connect the production domain.
