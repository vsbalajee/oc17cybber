# KAG Tiles - Security Stage Notes

This backend package contains the security layer for KAG Tiles (Lead capture, Vulnerability Disclosure, Incident Intake).

Key features implemented in this stage:
- Helmet-driven security headers, CSP, HSTS
- Strict CORS whitelist driven by ALLOWED_ORIGINS / SITE_URL
- Rate limiting (express-rate-limit)
- Request sanitization (sanitize-html) to remove HTML from user-supplied text
- File uploads with multer: size limit 10MB (configurable), allowed MIME types configured by ALLOWED_UPLOAD_MIMES
- Parameterized queries via node-postgres (pg) to prevent SQL injection
- Audit logs stored in audit_logs table with privacy-preserving IP hashing (SHA-256 + AUDIT_SALT)
- Acknowledgement emails sent via nodemailer (best-effort)
- Structured logging via winston and request logs via morgan

Security considerations / operator notes:
- Set a strong, unique AUDIT_SALT in production to prevent IP de-anonymization.
- Use a secure DATABASE_URL that references a DB user with the password managed by secrets manager; the migration creates a kag_app role but you should replace the password and manage roles via DB admin.
- Replace local uploads with object storage (S3, GCS) and use signed URLs in production; do not serve uploads from the app for large scale deployments.
- Ensure SMTP credentials are set and restricted to a send-only mailbox.
- Review CSP directives in middleware/security.js to tighten third-party allowances (scripts/styles) based on frontend build outputs.
