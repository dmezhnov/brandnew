/** Fails unless the version of the system, such as 15.7.3, is a release of expected, such as 15. */
export function checkRelease(
    system: string,
    version: string,
    expected: string,
): void {
    const found: string = version.trim();
    const rest: string = found.slice(expected.length);

    if (!found.startsWith(expected) || /^\d/.test(rest))
        throw new Error(`this is ${system} ${found}, expected ${expected}`);
}
