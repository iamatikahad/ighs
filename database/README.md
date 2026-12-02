# Database — Oracle 12c

Run order (as the application schema user):

1. `sequences.sql` — sequences for reference numbering (`APP_NO_SEQ`, etc.)
2. `schema.sql` — all tables, PKs, FKs, indexes, constraints
3. `triggers.sql` — audit triggers on admissions/notices
4. `seed.sql` — roles, permissions, admin user, pages, settings, classes

## Compatibility notes

- Primary keys use `GENERATED ALWAYS AS IDENTITY` (12c feature).
- `OFFSET … FETCH NEXT` pagination (12c).
- `LISTAGG` used in auth queries (11gR2+).
- No JSON type, no `JSON_TABLE`, no 12.2+ `IF NOT EXISTS` — all plain 12c SQL.
- CLOB bodies are fetched as strings via `oracledb.fetchAsString`.

## Key tables

See `schema.sql` comments. Highlights:

- `SCHOOL_SETTINGS(SETTING_KEY, SETTING_VALUE, LANG)` — bilingual key/value CMS settings
- `WEBSITE_PAGES` + `PAGE_TRANSLATIONS(PAGE_ID, LANG, BODY)` — page content
- `ADMISSION_APPLICATIONS` — online applications with `APPLICATION_NO`
- `RESULTS` + `EXAMINATIONS.IS_PUBLISHED` — public result gating
- `AUDIT_LOGS` — populated by triggers + app-level logging
