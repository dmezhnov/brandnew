/**
 * What the exec mode reads: the inner runner split into words, and the directory
 * that holds new and brandnew.
 */
export function execEnv(): { inner: string[]; binDir: string } {
    const binDir: string | undefined = Bun.env.BRANDNEW_BIN_DIR;

    if (!binDir)
        throw new Error('BRANDNEW_BIN_DIR is not set (use the test mode)');

    const inner: string[] = (Bun.env.BRANDNEW_INNER_RUNNER ?? '')
        .split(' ')
        .filter(Boolean);

    return { inner, binDir };
}
