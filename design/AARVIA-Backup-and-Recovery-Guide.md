# AARVIA Backup & Recovery Guide (Phase 4.7)

**Status:** Procedure documented; live `pg_dump`/`pg_restore` test **not** executed locally because PostgreSQL credentials are unavailable.

---

## 1. Backup Strategy

- **Tooling:** Logical backups via `pg_dump -Fc` (custom compressed format) or managed cloud PostgreSQL automated snapshots + Point-in-Time Recovery (PITR).
- **Frequency:** Daily automated full backups + continuous WAL archiving (PITR) for production.
- **Retention:** 7 daily, 4 weekly, 3 monthly encrypted backups.
- **Encryption:** AES-256 server-side storage encryption at rest and TLS in transit; never store unencrypted `.sql`/`.dump` files in the repository.

## 2. Backup & Restore Commands (PostgreSQL)

**Create Backup:**
```bash
pg_dump -Fc --no-owner --no-acl -h <host> -U <user> -d aarvia -f aarvia_$(date +%F).dump
```

**Restore to Isolated Verification Database (Never overwrite production directly):**
```bash
createdb -h <host> -U <user> aarvia_restore_test
pg_restore --no-owner --no-acl -h <host> -U <user> -d aarvia_restore_test aarvia_YYYY-MM-DD.dump
```

## 3. Recovery Validation

After restoring to `aarvia_restore_test`, verify row counts across `users`, `tasks`, `memories`, and `conversations`, confirm `alembic current` matches `head`, and test `/ready`.
