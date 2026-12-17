# Unfold365 v1.5

A space to become the person you envision.

Publish main / (root) with GitHub Pages over HTTPS. Open the project URL online once before trying offline. On iPhone use Safari → Share → Add to Home Screen. For local development use localhost. Run tests with Node 22+ using `node test.cjs`.

Today shows scheduled check-ins. Choose Journey → date → View commitments to backfill. Use Resolutions to edit, pause, delete or change a history entry. Habit quotas count distinct dates per Monday–Sunday week or calendar month. Custom habits use selected weekdays. Count and savings use daily additions, with savings stored in centavos. Decrease uses the latest measurement. One-time goals finish once. Abstinence counts confirmed days without assuming a missed check-in means a lapse.

Records stay in IndexedDB on this device and browser profile. No accounts, sync or Firestore rules. Export JSON regularly and before clearing storage or switching to an installed app. Import replaces all records after confirmation. Older v1.0 backups replace only resolutions. Backups are plaintext. Treat other scripts hosted on the same origin as trusted.

Release files include index.html, styles.css, app.js, year.js, sw.js, manifest.json, icon-192.png, icon-512.png, apple-touch-icon.png, favicon.ico, test.cjs and README.md. Keep versioned asset URLs, header and cache name aligned. Suggested commit message is "Unfold365 v1.5 - Add guided setup and editable resolution ideas".

Manual smoke tests before wider distribution include Safari and Android installation, midnight rollover, offline relaunch, backup round trip, sidebar dismissal, keyboard layout and refresh after deployment.

## Journal and letters

Use Today to reflect or Journey to choose a date and record a milestone. Open Journal & Milestones from the sidebar to edit or delete entries. Letters to Myself lets you write a letter and choose a future date. Today shows a reminder once it is ready. Open the letter to see check-in days, milestones and recorded targets reached during that period. These summaries use the current records and targets. Sealing is symbolic and uses local device time. No encryption or external notifications. Sealed letters can be deleted with confirmation.

The app keeps the original database and adds a memories key in the journal store. Export before upgrades. Close older tabs before using the new version. A v1.0 app cannot read v1.2 or newer backups.

## v1.3
year.js powers My Year and Journey insights. The month totals count distinct logged days. Shade intensity counts one, two or at least three check-ins. Check-ins exclude journal items. Targets show cumulative results through the selected year.

## v1.4
My Year includes a review and optional carry-over for each resolution ending that year. Previous Years lists prior years with records plus last year. Review counts target-based resolutions with activity that year meeting their target at the cutoff. History reflects current edits. Each new copy retains the original starting value and target, resets activity, and runs January through December. A source can have only one existing copy.

## v1.5
New users can skip the welcome guide or opt out with Do not show again. Existing records bypass the guide. Reopen Getting Started in the menu or Browse ideas in a new resolution. Eight examples are editable before saving. The guide preference is local to this browser and excluded from backups.
