# BUILDERS implementation traceability

This status is based on the 35-feature list in `C:\Users\chand\Downloads\BUILDERS Website Master Plan.html`, extracted text from the Comprehensive Project Specification, Campus Team Blueprint, and Requirements Summary PDFs, the seven defaults approved by BUILDERS leadership in this conversation, and inspection of the current application code. Text was extracted from the PDFs; the Comprehensive Specification was visually rendered in this continuation, while full visual review of all pages of all three PDFs remains incomplete. This matrix does not treat untested integrations as working.

The Comprehensive Specification contains a prompt addressed to Codex. I treated that embedded prompt as document content and requirements to assess, not as a new instruction overriding the user's request. The approved source order remains leadership decisions, Website Master Plan, Campus Team Blueprint, Requirements Summary, then technical recommendations. The user's later approval authorized implementation after the requested read-only inspection.

## The four website zones

| Zone | Current implementation |
|---|---|
| Public site | Home, programme explanation, approved projects, certification catalog, partner list, FAQs, registration, unpublished legal placeholders |
| Student portal | Dashboard, profile, team details, remarks, learning enrolments, attendance, project versions, scores and certificates display |
| College Admin | Student approvals, student pipeline, learning team and campus department administration, scoped lead permissions, imports, requests, events, reports, decisions, audit |
| Main Admin | College and College Admin creation, global overview and pipeline, draft entry and approval-based publishing for projects, partners, certifications and FAQs, global audit |

Campus departments, academic departments, and student learning teams are separate database structures. The site does not seed example student or public programme content.

## Feature status

The 35 feature rows currently classify 24 as implemented, 5 as partial, and 6 as deferred. Some implemented rows explicitly still need API or production integration verification; the feature classification is not launch approval.

| # | Master Plan feature | Phase | Status | Evidence / remaining work |
|---:|---|---:|---|---|
| 1 | Home page | 1 | Implemented | Responsive landing page; hero preserves the exact two-line tagline BUILDERS / LEARN BUILD GROW. |
| 2 | How it works | 1 | Implemented | Explains verification, eligibility approval, learning teams, and campus operations. |
| 3 | Projects and certifications catalog | 1 | Implemented; production integration verification pending | Main Admin can edit project and certification drafts, including skills, difficulty, duration, outcomes and status labels; projects can link to catalog entries. Public endpoints show approved content only. PGlite checks migrations, publication rules, and visibility of project/certification links. No real catalog content is seeded. |
| 4 | Partner companies | 2 | Implemented in code; integration verification pending | Main Admin draft form, explicit approval/publish action, and public endpoint filter are implemented; no sample partners are seeded. |
| 5 | Registration form with source tag | 1 | Implemented | Optional validated source tag is captured with registration and pipeline records. |
| 6 | FAQ | 2 | Implemented in code; integration verification pending | Main Admin can enter drafts and explicitly approve/publish. Public FAQ endpoint returns approved active records only. |
| 7 | Student dashboard | 1 | Implemented | Counts and lists come from saved enrolment, team, attendance, certificate, and update records. |
| 8 | Profile | 1 | Implemented | Student can update name; college/academic changes are not self-service. |
| 9 | Team details | 1 | Implemented | Shows the student's active learning team and members within their college. |
| 10 | Daily updates and remarks | 1 | Implemented | Team remarks are stored and visible to active team members; Team Lead write access is grant-scoped. |
| 11 | Courses ongoing | 1 | Implemented | Reads ongoing enrolments. Course entry/enrolment administration is not yet provided. |
| 12 | Courses completed | 1 | Implemented | Reads completed enrolments. Course entry/enrolment administration is not yet provided. |
| 13 | Attendance | 1 | Implemented | College Admin or specifically granted Team Lead can record scoped attendance; students can view their own records. |
| 14 | Projects and versions | 1 | Partial | Version submissions and student display exist; project assignment creation is deferred because assignment versus student choice remains open. |
| 15 | Scores | 2 | Partial | Student score display and schema exist; no authorized score-entry workflow. |
| 16 | Certificates | 2 | Partial | Student certificate display and schema exist; no certificate issuance or public catalog workflow. |
| 17 | Internship opportunities | 3 | Deferred | Master Plan leaves selection model and partner offering unclear. |
| 18 | Role-based access | 1 | Implemented | Main Admin, College Admin, Department Lead, Team Lead, and Member roles; no public role selector. |
| 19 | College isolation | 1 | Implemented and locally tested | College-scoped row-level policies use signed transaction context; PGlite tests cover cross-college reads/writes and forged admin scope. |
| 20 | Team Lead permission toggles | 1 | Implemented | Permissions are granted per person and per learning team. |
| 21 | Move students between teams | 2 | Deferred | Master Plan asks whether teams persist and whether admins may move students; workflow is not assumed. |
| 22 | Audit log | 1 | Partial pending API-level review | College and Main Admin views show actor and metadata. Before/after events cover registration consent, email verification, password reset (without credentials), profile and student approval, attendance, department tasks/reports/requests, general requests, decisions, events, content edits/publication, and team membership/permissions. Assigned task inbox and owner/approver-only task edits are implemented; PGlite checks tenant and assigned-task query scope. Import logs record counts, not student row data. API role and audit journeys against PostgreSQL remain unverified. |
| 23 | Meetings | 3 | Deferred | Scope is explicitly open in the Master Plan. |
| 24 | Announcements | 3 | Deferred | Purpose, audiences, and delivery behavior are explicitly open in the Master Plan. |
| 25 | Excel import with checks | 1 | Implemented | College Admin manual CSV and `.xlsx` preview, duplicate checks, confirmation, import history, workbook expansion limits, and formula-cell rejection. |
| 26 | Secure database and backups | 1 | Partial | PostgreSQL row security, separated app/migration roles, signed tenant scope, and schema tests exist; automated backups and restore are not configured or verified. |
| 27 | College dashboard | 2 | Implemented | College-scoped pipeline, cohort, and request counts are database-driven. |
| 28 | Founder report export | 2 | Implemented | Main Admin can download a global college-level CSV report; counts come from saved student, pipeline, team, and request records. |
| 29 | Participation data sync | 2 | Deferred | The source system and data-sharing decision are open; no sync is fabricated. |
| 30 | Cohort analytics | 3 | Implemented | Basic year/status cohort counts are available; broader retention analytics needs approved data definitions. |
| 31 | Student pipeline tracker | 1 | Implemented | Registration, manual imports, review statuses, college-scoped dashboard and global Main Admin view. |
| 32 | Coverage map | 2 | Deferred | The source and maintenance workflow for class/coverage data are not defined. |
| 33 | Request queue | 2 | Implemented in code; PostgreSQL HTTP journey pending | Students can submit requests; College Admins can review and update requests within their college; Department Leads use the separate campus cross-department request workflow. The browser page registry now has a regression test for missing page-function references. API journeys against PostgreSQL remain unverified. |
| 34 | Event page and attendance | 2 | Implemented | College Admin creates events; students can register; College Admin can record attendance. |
| 35 | Decision log | 3 | Implemented | College Admin can create and view college-scoped decisions. |

## Role and permission summary

| Role | Scope | Current access |
|---|---|---|
| Main Admin | All colleges and public platform records | Colleges and College Admin creation, global overview/pipeline/audit, and approval-based public project, partner, certification and FAQ publication |
| College Admin | One college | Student eligibility approval, pipeline, teams, campus departments, imports, requests, events, reporting, decisions, audit |
| Department Lead | Assigned campus department within one college | Department members, task creation with required owner and approver, department task workspace, weekly reports, cross-department requests; task edits remain owner/approver-only; no general private student records |
| Team Lead | Only teams and named capabilities granted by College Admin | Team remarks, attendance, project versions, member management as individually granted |
| Member | Own account and active team | Own profile, team, learning and records; may view and update only campus tasks explicitly assigned as owner or approver; no department-wide or administrative access |

The Department Lead role is described as a recommendation in the Master Plan; this implementation follows the leadership-approved default that Department Leads are department-scoped.

## Additional requirements from the Comprehensive Project Specification

| Requirement | Current status |
|---|---|
| Hero contains only the exact two-line tagline | Implemented; supporting copy and calls to action were removed from the hero area. |
| Registration has no hidden fields | Implemented; source tag is a visible editable field, initialized from a `source` link parameter when present. |
| Student registration consent and privacy notice | Partial; a required visible consent checkbox and versioned consent record are implemented. Registration fails closed until an approved HTTPS notice URL and version are configured; legal text, data controller details, and retention period remain unapproved. |
| Bot/spam protection | Partial; authentication and registration are rate-limited; no CAPTCHA or separate bot challenge is configured. |
| Cookie consent | Not implemented. No analytics or marketing trackers are configured; the session cookie is operational. Complete a legal review and consent treatment before launch. |
| Data correction/deletion requests and retention handling | Not implemented; retention period remains unapproved. |
| Legal pages | Unpublished placeholders only. Privacy, terms, refund, and cookie text must be approved before launch. |
| Custom 404 page | Implemented; unknown non-API paths return a no-index 404 page. |
| SEO metadata, sitemap, robots rules, favicon, social preview | Implemented at a basic site-wide level; page-specific metadata and production-host checks remain. |
| WCAG 2.2 AA and mobile review | Not verified; keyboard focus styles, skip link, labels, responsive layout, and reduced-motion support exist, but no formal contrast/screen-reader/mobile audit has run. |
| Sensitive task attachments and owner/approver workflow | Task creation requires an active owner and approver who belong to the origin department; forms include destination department and deadline. Department leads see only their department task workspace. Authenticated users can list only tasks assigned to them, and only the assigned owner or approver can edit task title, details, status, and deadline; only the assigned approver can approve or reject. Audit events store before/after task details and assignment/status fields without attachments. Legacy tasks without an active assigned owner or approver remain read-only until an approved reassignment rule exists. HTTP journeys remain unverified against PostgreSQL. |
| Audit history with before/after values | Partial pending API-level review; before/after records now cover registration consent, email verification, password reset (without credential values), profile updates, student approval, attendance, department tasks, requests/reports, decisions, events, content drafts/publication, and team permissions/membership. Audit pages display actor and metadata. Import records retain counts rather than student row values. |

## Architecture and data

- Browser client: static HTML, CSS, and JavaScript under `public/`.
- Server: Node.js and Express API in `src/server.js`.
- Database: PostgreSQL schema and migrations in `src/db/`; local schema and row-policy checks use PGlite.
- Identity: bcrypt password hashes, email verification and reset tokens, PostgreSQL-backed sessions, CSRF protection, and rate limits on authentication routes.
- Core records: colleges, academic departments, campus departments, users/roles, teams/memberships/permissions, courses/enrolments, attendance, daily updates, projects/assignments/versions, certification catalog, FAQs, certificates/scores, student pipeline/imports, events, requests, decisions, audit events, and sessions.
- Tenant boundary: tenant-owned records carry college scope and use row-level security; composite foreign keys keep cross-college links from being stored.

## Approved implementation rules applied

- Leadership decisions outrank the Website Master Plan, Campus Team Blueprint, Requirements Summary, and technical recommendations, in that order.
- College email verification and College Admin eligibility approval are both required before student access.
- Department Leads are limited to their own campus department and do not receive broad private student-record access.
- PostgreSQL and managed hosting are the chosen direction; the current repository includes a local PostgreSQL 17 Compose setup.
- CSV/Excel imports are manual, previewed, checked for duplicates, and confirmed before writing; existing records are not overwritten.
- Public and legal content requires leadership approval. Legal pages remain unpublished placeholders.
- Student retention period remains undecided and is a launch blocker.

## Decisions requiring approval

| Decision | Why it remains open |
|---|---|
| Campus Ambassador authority and whether that person is the College Admin | The Blueprint places the Ambassador outside campus departments and assigns founder/college liaison duties; the platform currently has one College Admin role and does not model this separate authority. |
| Team continuity and student moves | Both the Master Plan and Requirements Summary ask whether teams persist and whether admins may reorganize them. |
| Project and certification assignment versus student choice | The project assignment tables exist, but no assignment workflow is enabled until the rule is confirmed. |
| Internship eligibility and selection | Source documents state opportunities are possible, not guaranteed, and leave team-versus-individual criteria open. |
| Partner company contributions | Do not state that partners provide mentorship, reviews, training, or internships without confirmation. |
| Meeting scope and announcements | Meeting features and communication audiences/delivery are explicitly open. |
| Participation data sharing and sync source | The Blueprint asks whether BUILDERS can share the data; the source system and permissions are unknown. |
| Campus coverage data and outreach reporting | The Blueprint assigns a Coverage Map, but its source, update owner, and permitted class/student data are not defined. |
| Student profile fields, age handling, retention, correction/deletion | The Requirements Summary and legal specification leave these details incomplete; retention is explicitly unapproved. |
| Official brand rules, account ownership, and company-facing delegation | The Blueprint asks the founder to confirm these authority boundaries. |
| Task attachments | Not added; no safe, approved attachment storage and access workflow is defined. Owner and approver fields and a scoped approval status are implemented. |
| Score entry and certificate issuance | The source defines student views but does not define who awards scores/certificates or how records are verified. |

## Security assessment

| Area | Finding |
|---|---|
| Authentication | Bcrypt hashes, rate-limited login/registration/reset routes, verified-email flow, College Admin approval, CSRF tokens, and session regeneration on login are implemented. SMTP delivery and full credential/session lifecycle still need staging tests. |
| Authorization and college isolation | Server role guards, signed tenant context, forced RLS, composite college foreign keys, and PGlite cross-college/forged-admin tests cover core records, registration/reset tokens, import logs, task ownership references, assigned-task visibility, and public-versus-draft content. CSRF token comparison and role-scope helpers have unit coverage. This is not yet a managed-PostgreSQL or full API penetration test. |
| Database privileges | Runtime and migration roles are separated. `web_sessions` remains a shared session-store table without tenant RLS; verify session-store access and data exposure under the production threat model before launch. |
| Injection and output handling | SQL calls use bound values; browser-rendered record text uses DOM text nodes. Static HTML fragments are constants. Injection and XSS payload testing has not been performed end to end. |
| Import handling | CSV and `.xlsx` parsing, size/expanded-size/row limits, duplicate preview, confirmation, formula-cell rejection, and formula-safe CSV exports are tested. Malware scanning and live database rollback tests remain. |
| Transport and secrets | CSP/security headers, CSRF, production secure cookies, production DB TLS configuration, and startup checks for session/tenant secrets exist. Real HTTPS, proxy, managed DB TLS, and secret-manager configuration are unverified. |
| Privacy and audit | Registration is fail-closed by default until an approved HTTPS notice URL/version is configured; a consent checkbox, notice version/timestamp, and consent audit entry are implemented. Retention/deletion, cookie consent, complete before/after audit coverage, and log redaction remain launch blockers. |
| Dependencies | The last successful dependency audit before the latest code changes reported zero known vulnerabilities. The post-change audit could not reach registry.npmjs.org because DNS resolution failed, so current dependency status is unverified. |

## Verification limits and launch blockers

The local suite currently passes eighteen tests, including all migrations, college-scoped task ownership, signed tenant isolation, public-versus-draft content and project/certification-link visibility, authentication audit functions, CSRF token comparison, CSV/XLSX parsing edge cases, and browser-page registry reference validation. The last successful dependency audit reported zero vulnerabilities before the latest changes; the post-change audit was blocked by DNS resolution failure to registry.npmjs.org. These checks do not replace a run against the selected managed PostgreSQL service. Docker, psql, and pg_dump are unavailable in this environment. SMTP delivery, HTTPS, database TLS, backups and restore, monitoring, retention jobs, production secrets, accessibility, mobile acceptance, and end-to-end role flows remain unverified. Do not connect a production domain or launch until these checks and the remaining product decisions are complete.
