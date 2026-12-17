# Unfold365 v1.6

A space to become the person you envision.

Publish main from the repository root on GitHub Pages over HTTPS. Open online before first offline use. On iPhone use Safari → Share → Add to Home Screen. Existing users can use Refresh App from the sidebar. Close old tabs before switching versions. No Firebase or rules changes.

## One day at a time

Today contains resolution creation and daily check-ins. Choose a category, a tracking type and, for habits, a frequency. Set the target and dates. Weekly and custom weekday schedules require seven days between dates. Monthly schedules require one calendar month, clamped to the last day of the following month. Other targets must follow the start by at least a day. Existing data remains readable. Editing an older short schedule requires valid dates.

Resolutions contains a calendar for reviewing and backfilling check-ins. Milestones show overall progress as of today, with checkpoints at 25%, 50%, 75% and 100%. One-time goals switch directly to complete. Daily, abstinence and custom goals count eligible dates. Weekly and monthly credit is capped per Monday–Sunday week or calendar month and partial periods use available days. Count and savings entries add to the starting value. Decreasing goals use the latest measurement. Daily savings pace divides the remaining centavos by the remaining days, including today, rounded up.

My Year includes the heatmap, yearly review and optional rollover. Previous Years requires a previous resolution period or letter. A rollover copies starting values and targets and leaves the original history untouched.

## Local data

IndexedDB holds records on this device and browser profile. Use Export Backup before clearing site data. Import Backup accepts earlier files. A v1.0 backup replaces resolutions only. Later backups replace all records after confirmation. Old reflections and manual milestones remain in storage and backups without a separate journal interface. Letters use local time and are unencrypted, including in backup files. The welcome preference stays in localStorage.

## Release

Changed index.html, styles.css, app.js, year.js, sw.js, test.cjs and README.md. Keep manifest.json and all icons at the root. Suggested commit message is “Unfold365 v1.6 - Simplify daily check-ins and track measurable milestones”.

Run node test.cjs with Node 22+. Tests use DOM stubs. Check touch interactions, reduced motion, sidebar dismissal, import, offline relaunch and keyboard layout on target devices before wider distribution.
