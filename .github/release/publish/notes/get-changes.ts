import { FIRST_VERSION } from './first-version.ts';

/**
 * The section of a version in CHANGELOG.md without its heading, "" for the first version;
 * a missing or an empty section is an error.
 */
export function getChanges(changelog: string, version: string): string {
    if (version === FIRST_VERSION) return '';

    const section: string | undefined = changelog
        .replaceAll('\r\n', '\n')
        .split(/^## /m)
        .slice(1)
        .find((text) => text.split(/\s/)[0] === version);
    const changes: string = section?.replace(/^.*\n?/, '').trim() ?? '';

    if (!changes)
        throw new Error(`CHANGELOG.md has no changes under "## ${version}"`);

    return changes;
}
