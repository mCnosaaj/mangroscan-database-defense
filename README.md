# MangroScan Database Defense

Interactive IT228 database presentation with an ERD explorer, table details, SQL examples, views, procedures, and trigger demonstrations.

## Run locally

Run this command in the repository folder:

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open http://localhost:8080/ in a browser.

The presentation uses saved database metadata. The SQL scripts in sql/ support a separate pgAdmin demonstration.

The saved pgAdmin ERD contains 89 tables and 153 foreign keys. The supplied SQL backup represents 59 application tables. Synthetic reporting data is labeled in the presentation.

## Repository history

The existing website was uploaded in 58 import commits. These commits describe packaging batches, rather than earlier development activity.
