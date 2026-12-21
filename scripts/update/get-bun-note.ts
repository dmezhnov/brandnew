/**
 * A note once Bun reports a version of Node.js that Renovate accepts, empty until then: from
 * that version on Renovate may run without Node.js.
 */
export function getBunNote(version: string, range: string): string {
    if (!Bun.semver.satisfies(version, range)) return '';
    return `note: Bun reports Node.js ${version}, which Renovate accepts (${range}): try Renovate under Bun and drop node from the tools of this task`;
}
