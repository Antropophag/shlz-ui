// Generated release notes repeat names and selectors but are not consumers.
// Keep them in the separate scan for unclassified higher-level surfaces.
const releaseNotes =
  /^packages\/(?:behaviors|icons|styles|tokens)\/CHANGELOG\.md$/;

export function historicalReferences(sources) {
  return sources.filter(({ path }) => !releaseNotes.test(path));
}
