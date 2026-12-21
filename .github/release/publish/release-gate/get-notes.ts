/** The section of the release notes about the missing targets, or "" when there are none. */
export function getNotes(missing: string[]): string {
    if (!missing.length) return '';
    return `\n\n## Targets missing from this release\n\n${missing.join('\n')}\n`;
}
