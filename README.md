# Unfold365 v1.0

A space to become the person you envision.

Publish main / (root) with GitHub Pages over HTTPS. Open the project URL online once before trying offline. On iPhone use Safari → Share → Add to Home Screen. For local development use localhost. Run tests with Node 22+ using `node test.cjs`.

Today shows scheduled check-ins. Choose Journey → date → View commitments to backfill. Use Resolutions to edit, pause, delete or change a history entry. Habit quotas count distinct dates per Monday–Sunday week or calendar month. Custom habits use selected weekdays. Count and savings use daily additions, with savings stored in centavos. Decrease uses the latest measurement. One-time goals finish once. Abstinence counts confirmed days without assuming a missed check-in means a lapse.

Records stay in IndexedDB on this device and browser profile. No accounts, sync or Firestore rules. Export JSON regularly and before clearing storage or switching to an installed app. Import replaces all resolutions after confirmation. Backups are plaintext. Treat other scripts hosted on the same origin as trusted.

Release files include index.html, styles.css, app.js, sw.js, manifest.json, icon-192.png, icon-512.png, apple-touch-icon.png, favicon.ico, test.cjs and README.md. Keep versioned asset URLs, header and cache name aligned. Suggested commit message is "Build Unfold365 v1.0 with local resolution tracking and offline support".

Manual smoke tests before wider distribution include Safari and Android installation, midnight rollover, offline relaunch, backup round trip, sidebar dismissal, keyboard layout and refresh after deployment.
