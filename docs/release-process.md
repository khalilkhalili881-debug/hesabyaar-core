# Release Process

## Every release

1. **Bump semver.** Decide the release type (major / minor / patch /
   documentation / certification).
2. **Append a `ReleaseEntry`** to `RELEASE_HISTORY` in
   `src/lib/release/registry.ts`. Include:
   - `version` (unique semver)
   - `releaseId` (`HY-YYYY-NNN`)
   - `name`, `buildNumber` (monotonic), `buildDate`
   - `type`, `channel`, `qa`, `certification`, `features[]`
3. **Update CHANGELOG.md** with the same version and highlights.
4. **Run the registry audit** — open `/administration/about`; the
   integrity card must read *Passed*.
5. **Grep for hardcoded versions**:
   ```bash
   grep -rn "v1\.[0-9]" src/ | grep -v "src/lib/release" | grep -v "docs/"
   ```
6. **Publish** through the standard Lovable publish flow.

## Prohibited

- Editing certified accounting, reporting, posting, or schema code.
- Reusing a version number.
- Hardcoding a version string in any component, route, or doc header.
