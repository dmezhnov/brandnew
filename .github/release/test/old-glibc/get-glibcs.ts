/** The version, as "glibc <version>", that each C library under root names in its text. */
export async function getGlibcs(root: string): Promise<string[]> {
    const found: string[] = [];

    for (const path of new Bun.Glob('**/libc[.-]*so*').scanSync({
        cwd: root,
        onlyFiles: true,
    })) {
        const text = await Bun.file(`${root}/${path}`).text();
        const [, version] =
            text.match(/stable release version (\d+\.\d+)/) ?? [];

        if (version) found.push(`glibc ${version}`);
    }

    return found;
}
