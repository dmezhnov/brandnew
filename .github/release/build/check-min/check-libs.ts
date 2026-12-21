/** Throws when a library is not one of the system's (globs); with min "static" none is allowed. */
export function checkLibs(libs: string[], system: string[], min: string): void {
    const allowed: Bun.Glob[] =
        min === 'static' ? [] : system.map((s) => new Bun.Glob(s));
    const foreign: string[] = libs.filter(
        (lib) => !allowed.some((g) => g.match(lib)),
    );

    if (foreign.length)
        throw new Error(
            min === 'static'
                ? `not static, needs ${foreign.join(' ')}`
                : `not a part of the system: ${foreign.join(' ')}`,
        );
}
