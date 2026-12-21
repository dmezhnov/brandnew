/** The sorted paths an archive must hold: the directory, the docs and these binaries. */
export const getLayout: (dir: string, binaries: string[]) => string[] = (
    dir: string,
    binaries: string[],
) => ['', 'LICENSE', 'README.md', ...binaries].map((f) => `${dir}/${f}`).sort();
