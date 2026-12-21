/** Everything directly inside dir; nothing when it does not exist. */
export async function getNames(dir: string): Promise<string[]> {
    try {
        return await Array.fromAsync(
            new Bun.Glob('*').scan({
                cwd: dir,
                onlyFiles: false,
                dot: true,
                followSymlinks: false,
            }),
        );
    } catch (e) {
        if ((e as { code?: string }).code === 'ENOENT') return [];
        throw e;
    }
}
