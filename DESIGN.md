# Public website design and data boundary

## Experience

The public site uses a black cosmic canvas, restrained star field, cyan–blue–violet accents, rounded surfaces, and a CSS orbital pulse. The landing page introduces the 2019 workplace-comfort snapshot before presenting the interactive analytical view.

The layout is responsive, keyboard navigable, and compatible with reduced-motion preferences. It uses system fonts and contains no external scripts, fonts, image requests, or SVG illustrations.

## Two-file runtime

- `index.html` is the editorial website shell.
- `dashboard-artifact.html` is the self-contained interactive aggregate dashboard and the only chart/data runtime.

The shell embeds the dashboard with a relative iframe URL and also provides a full-screen link. This structure works from the GitHub Pages project path and when the files are opened locally.

## Public-data policy

The dashboard’s aggregate calculations and methodology are preserved, but the public package omits the original export and all row-level reading records. The published reader has no source-sample table and no row-level dataset or filter target.

The public date selector begins 16 May 2019. All 15 May rows are excluded from every derived dataset, and any aggregate row whose `reading_count` is below 10 is suppressed. This removes the small 16 May hour-12 group and all other sub-10 buckets from charts, tables, and the embedded payload.

Visible headline values reconcile to the full 1,000-reading source snapshot, while drill-down views respect the public suppression boundary. Source provenance remains descriptive so viewers can understand how the aggregates were produced, while the underlying files stay outside the public repository.
