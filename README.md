# Working Environment Dashboard — public website

This repository is the public, deployable website edition of the Working Environment Dashboard.

## Open the website

After GitHub Pages is enabled, visit:

https://arthurespinosajr.github.io/working-environment-dashboard/

`index.html` provides the designed landing page and embeds the interactive dashboard from `dashboard-artifact.html`. Both files work together on GitHub Pages without a server, package installation, or third-party CDN.

## Published data boundary

The website presents aggregate statistics derived from a 1,000-reading workplace sensor snapshot whose latest observation is 19 May 2019. Public date-level views begin 16 May. The public package intentionally excludes:

- the original CSV export;
- reviewed row-level JSON;
- the canonical artifact manifest;
- source generators and private working files; and
- the dashboard’s row-level sample table;
- the 15 May date option and all date-level rows for that date; and
- every aggregate bucket containing fewer than 10 readings.

The interactive dashboard retains aggregate KPI, hourly, daily, distribution, insight, and data-quality views after the public suppression rules are applied. It is a published 2019 snapshot, not a live sensor feed.

## Public file allowlist

- `.nojekyll`
- `index.html`
- `dashboard-artifact.html`
- `README.md`
- `DESIGN.md`
- `tests/site-only.test.mjs`

No other files are required for the public website.

## Validation

Run the package test with Node.js:

```text
node --test tests/site-only.test.mjs
```

The test checks the public file boundary, confirms that the embedded dashboard contains aggregate datasets only, enforces a minimum public bucket size of 10, verifies that no 15 May or timestamp-level records remain, and confirms that the landing page points to the packaged dashboard without external dependencies.
