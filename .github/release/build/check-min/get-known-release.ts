/**
 * Looks a version up in a table of [version, oldest release known to have it] in rising
 * order; one newer than the table is an error, for it has to be measured first.
 */
export function getKnownRelease(
    name: string,
    version: string,
    releases: Record<string, number[]>,
): number[] {
    const release: number[] | undefined = releases[version];

    if (!release)
        throw new Error(
            `${name}${version}: unknown which release has it first, find out and add it to version-kinds.ts`,
        );

    return release;
}
