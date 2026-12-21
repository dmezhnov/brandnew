/** Fails unless the version of macOS, such as 15.7.3, is a release of min, such as 15. */
export function checkMacos(version: string, min: string): void {
    const found: string = version.trim();

    if (found !== min && !found.startsWith(`${min}.`))
        throw new Error(`this is macOS ${found}, expected ${min}`);
}
