/**
 * Splits a list of package names at whitespace; an empty list or a malformed name is an
 * error.
 */
export function getPackageNames(text: string): string[] {
    const names = text.split(/\s+/).filter(Boolean);

    if (!names.length) throw new Error('PACKAGES is empty');

    const bad = names.find((n) => !/^[a-z0-9][a-z0-9+.:-]*$/.test(n));

    if (bad) throw new Error(`not a package name: "${bad}"`);
    return names;
}
