/** The archive's file name and the directory inside it: zip for Windows, tar.gz elsewhere. */
export function getArchiveName(
    triple: string,
    version: string,
): { dir: string; file: string } {
    const dir: string = `brandnew-${triple}-v${version}`;

    return {
        dir,
        file: `${dir}.${triple.includes('-windows-') ? 'zip' : 'tar.gz'}`,
    };
}
