# MangroScan database report

Sole source: `mangroscan_backup_10_12_2026.sql` (PostgreSQL 18.4).

59 app tables, 109 foreign keys, four regular views, one materialized view, five functions, zero stored procedures and 40 triggers. The slide 4 ERD is the saved pgAdmin diagram (`mangroscan-erd.pgerd`, 75 app + 14 public tables). Table definitions, row counts and role allocations are extracted from this backup. The website does not connect to a database. No row-level personal data or credentials are published.

Restore the original backup in PostgreSQL for live queries. `sql/02 - Live demonstration.sql` contains read-only examples. The old reporting-lab installer is retired.

Serve this directory with `python -m http.server 8080 --bind 127.0.0.1` and open `Start%20report.html`. `backup-audit.json` records the source hash and extracted inventory.

## Website source files

- `index.html` and `Start report.html`: page content.
- `assets/css/report.css`: main design and layout.
- `assets/css/responsive.css`: responsive layouts and navigation styling.
- `assets/js/report.js`: report data, table explorer and slide behavior.
- `assets/js/responsive.js`: hamburger navigation and mobile table behavior.

Keep both HTML entry points synchronized when editing page content.
