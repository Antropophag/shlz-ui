## Context

`docs/components/file-upload.md` assigns the queue to consumers. `packages/behaviors/src/file-upload.ts` emits a bubbling FileList for change and drop, including empty native changes, and never assigns dropped files to the input.

## Decisions

- Use request events, not a writable FileList or two-way queue. The app can reject asynchronously and distinguish duplicate filenames with its own keys. Persisted rows need no synthetic File. Retry, cancellation, progress, validation, previews (including URL revocation), transport and announcements stay in the app.
- Treat the native input as a transient picker, not multipart form state. Copy synchronously before drag data expires and clear only native changes before callbacks (including reentrant unmount) for same-file reselection. Apps construct submissions and handle form resets explicitly. Do not duplicate the native change listener or globally enhance this subtree.
- Render the labelled native control and serializable rows directly: unlike Date Picker the controller needs existing markup. Browser objects stay out of SSR and hydration state. Stable root/input identity preserves native focus through parent updates.

## Non-goals

No core changes, visual decisions, production adapter, upload service or component completion claim. V41 owns production rendering, accessibility and full gate evidence.
