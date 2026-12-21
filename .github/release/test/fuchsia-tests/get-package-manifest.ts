/** The list of the package's files, <path in the package>=<path here>. */
export function getPackageManifest(
    share: string,
    names: string[],
    libraries: string,
): string {
    return [
        `meta/package=${share}/meta/package`,
        ...names.map((_, i) => `meta/t${i}.cm=${share}/meta/t${i}.cm`),
        ...[...names, 'new', 'brandnew'].map((n) => `bin/${n}=${share}/${n}`),
        `lib/ld.so.1=${libraries}/sysroot/dist/lib/ld.so.1`,
        `lib/libfdio.so=${libraries}/dist/libfdio.so`,
        '',
    ].join('\n');
}
