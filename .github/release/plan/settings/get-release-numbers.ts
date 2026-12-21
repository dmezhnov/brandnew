/** The numbers of a guest release such as 11.1 or r151054; null = not a release. */
export function getReleaseNumbers(release: string): number[] | null {
    const [, digits]: RegExpMatchArray | [] =
        release.match(/^r?(\d+(?:\.\d+)*)$/) ?? [];

    return digits ? digits.split('.').map(Number) : null;
}
