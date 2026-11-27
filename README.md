# BUILDERS platform

Four audience areas share one application while keeping their work scoped:

- Public website
- Student portal and learning teams
- College administration
- Main administration

Campus departments are stored separately from student learning teams. Academic departments selected during student registration are also separate from campus operating departments.

## Local setup

Requirements: Node.js 20 or later, Docker Compose, and SMTP credentials for email verification and password reset.

1. Copy the .env.example file to .env and replace all example credentials with long random values. Generate separate random SESSION_SECRET and TENANT_CONTEXT_SECRET values (at least 32 bytes each). Set separate POSTGRES_PASSWORD and BUILDERS_APP_PASSWORD values; keep database owner credentials separate from app credentials.
2. Set INITIAL_MAIN_ADMIN_EMAIL and INITIAL_MAIN_ADMIN_PASSWORD for the first run. The password must be at least 12 characters.
3. Start PostgreSQL with: docker compose up -d db
4. Install packages with: npm install
5. Apply the schema with: npm run migrate
6. Start the application with: npm start

The bootstrap creates only the initial Main Admin. Remove the bootstrap email and password from the runtime environment after that account exists. Administrators cannot self-register.

## Database and tenant access

Migrations run as builders_owner, a non-login BYPASSRLS owner. Runtime connections use builders_app, which has NOBYPASSRLS; every tenant transaction sets its college scope and is protected by PostgreSQL row-level security. Tenant context is HMAC-signed using TENANT_CONTEXT_SECRET; keep it separate from the session secret and rotate it with a planned restart. Never run the web process with the migration or database-superuser credentials.

Public partner entries require an explicit publication_approved=true record. Public metrics are not fabricated or seeded.

## Current deployment limits

Production settings require HTTPS, a strong session secret, valid managed PostgreSQL credentials with TLS, and configured SMTP. This repository contains no production hosting account, approved legal text, approved partner content, or verified backup provider. Do not connect a production domain until the launch checklist is complete.

Student registration is disabled until `PRIVACY_NOTICE_APPROVED=true`, `PRIVACY_NOTICE_VERSION`, and an approved HTTPS `PRIVACY_NOTICE_URL` are configured. A registering student must affirm the visible consent checkbox; the accepted notice version and timestamp are saved with the registration and audit event. Do not set the approval flag for draft or placeholder text.
