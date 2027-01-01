# Artistry Templates — BOT-MAP

Bilingual (English/Spanish, formal usted) phone PWA that generates hardscaping scope statements, costs, client emails, subject lines and texts, and saves projects in folders. Used by Victor Fernandez and Jonatan of Artistry Pavers, North Palm Beach, FL.

- Repo: `Artistry-Suite/artistry-templates` (branch `main`)
- Live: https://artistry-suite.github.io/artistry-templates/
- Local folder: `/workspace/artistry-templates`

## Files
- `index.html` — the whole app (HTML, CSS, JS).
- `sw.js` — service worker: network-first HTML, cached app assets.
- `manifest.json`, `manifest.webmanifest` — PWA install manifests.
- `favicon.ico`, `icons/` — app icons.
- `sounds/` — `1up.mp3` (Save), `coin.mp3` (Copy), `click.mp3`.
- `BOT-MAP.md` — this file.
- `LICENSE` — proprietary copyright notice of Artistry Pavers, L.L.C. (same as Launcher); commit it with releases.
- `README.md`, `robots.txt`, `.nojekyll` — repo and hosting files.

## Features (`index.html`)
- Copyright notice: footer `#copyright` at the bottom of the start screen opens the pop-up `#copyright-overlay`; `bindCopyright`; EN/ES strings `copyright`, `copyrightTitle`, `copyrightText`, `copyrightClose` in `UI`. The same license text is a comment at the top of `index.html` and `sw.js`.
- Statement: `buildStatement`
- Email, subject line, text to client: `buildEmail` (first-name greeting via `firstNameOf`), `buildSubject` (full name), `buildClientText`; rendered by `render`
- Editable email and subject, Reset to template: `renderEmailBoxes`, `currentEmailText`, `currentSubjectText`, `loadEmailEditsFromRecord`, `recordEmailTexts`, `clearEmailEdits`; buttons `reset-email-btn`, `reset-subject-btn`
- Save / open / close project: `saveCurrentProject`, `openProject`, `closeProjectAndGoHome`, `resetForm`; unsaved-change check `formIsDirty`
- Client picker and guard: `openPicker`, `renderPickList`, `pickNeedsGuard`, `showPickGuard`, `startFreshForPick`
- Client email card: `renderEmailCard`
- Sounds: `loadSounds`, `playSound`, `setMuted`
- Folders and sync status: `renderFolders`, `projectCloudState`, `renderCloudBar`, `refreshCloudUi`, `loadSyncedMap`, `markTemplateSynced`
- Templates sheet sync and queue: `syncTemplatesFromSheet`, `projectToSheetTemplate`, `sheetTemplateToProject`, `projectFullFields`, `fillMissingFullFields`, `sheetTemplateUpsert` (GET, POST for long URLs via `sheetPost`), `syncTemplateUpsert`, `syncTemplateDelete`, `queueTemplateOp`, `flushTemplateQueue`, `recordTombstone`
- Clients sheet sync and queue: `sheetRequest`, `fetchClients`, `buildSheetClient`, `sheetUpsert`, `syncProjectToSheet`, `queueWrite`, `flushSheetQueue`
- Settings and languages: `renderSettings`, `saveSettings`, `applyLanguage`, `applyTheme`, `t` (UI strings in `UI`), `saveConnection`, `readSharedConnection`
- Backup / restore: handlers for `backup-btn`, `restore-btn`, `restore-file`; `backupFileName`, `downloadBlob`
- Auto-update: `checkForUpdate`, `applyIncomingVersion`, `showUpdateBar`, `hasUnsavedWork`, `persistDraftForReload`, `restoreDraftIfAny`

## Shared Apps Script
Local copy: `/workspace/artistry-suite-data/apps-script/Code.gs` (not in this repo). Templates owns only:
- The `Templates` tab, 29 columns: A Project ID, B Client ID, C Client Name, D Folder, E Description, F Area, G Job Type, H Sq Ft, I Material, J Quoted, K Permit, L Cost, M Additional Comments, N Statement Lang, O Email Lang, P Text Lang, Q Created, R Updated, S Deleted, T Email Subject, U Email Body, V Statement, W Client Text, X Street, Y City, Z State, AA Zip, AB Phone, AC Client Email. `templates_list` returns V–AC as `statement`, `clientText`, `street`, `city`, `state`, `zip`, `phone`, `clientEmail`.
- Actions in `doGet`/`doPost`: `templates_list`, `templates_upsert`, `templates_delete`.
- Helpers: `templatesSheet_`, `findTemplateRow_`, `listTemplates_`, `upsertTemplate_`, `deleteTemplate_`; V120 helpers `ensureTemplateEmailColumns_`, `emailText_`, `readTemplateEmailColumns_`, `writeTemplateEmailColumns_`, `listTemplatesV120_`, `upsertTemplateV120_`; V121 helpers `ensureTemplateFullColumns_`, `listTemplatesV121_`, `upsertTemplateV121_` (the V121 list/upsert branches run first).

Rule: start from the latest shared `Code.gs`, only add to it, and change only Templates code. Never remove or alter Clients, Routes Visits, or any other app's code.

## Browser storage
- localStorage: `artistry-projects` (saved projects), `artistry-settings`, `artistry-sound-muted`, `artistry-suite-connection` (sheet URL and key, device only), `at-clients` (client cache), `at-sheet-queue` (Clients queue), `at-templates-queue` (Templates queue), `at-templates-tombstones` (deleted projects), `at-templates-synced` (confirmed synced versions).
- sessionStorage: `at-update-draft` (draft kept across an update reload).

## Publishing
- Current version: **v1.21**. Publish only after Victor approves.
- Numbering: v1.x, matching Artistry Estimates. Set `APP_VERSION` in `index.html` and the service worker cache to `artistry-templates-v1-NN` (for example `artistry-templates-v1-20`).
- Save a local snapshot in `versions/v1.NN-YYYY-MM-DD/`.
- Publish from a clean clone. Commit as `Artistry-Suite <362548080+Artistry-Suite@users.noreply.github.com>`. Check `git status` first.
- Never commit: `Code.gs`, `HOSTING.txt`, previews, `versions/`, screenshots, zips, sound previews, `src-*/`, `*-preview/`, `icon-options/`.
- One annotated tag per release (for example `v1.20`); keep all existing tags. Push the commit and the tag.
- Update this file when the app changes.

## Quirks
- The sheet key and URL are never put in code, the repo, backups, or chat. Every sheet request sends them from the device.
- Test only against a local mock, never the real Google Sheet.
- `Code.gs` prefixes email subject/body and V–AC values starting with `=`, `+`, `-`, or `@` with an apostrophe (`'`) so Google Sheets stores them as text, not formulas.
