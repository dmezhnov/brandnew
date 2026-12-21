/** Writes files under dir; a body "-><target>" makes a symlink. */
export async function writeTree(
    dir: string,
    files: Record<string, string>,
): Promise<void> {
    for (const [path, body] of Object.entries(files))
        if (body.startsWith('->')) {
            await Bun.$`mkdir -p ${`${dir}${path}`.replace(/\/[^/]+$/, '')}`;
            await Bun.$`ln -s ${body.slice(2)} ${dir}${path}`;
        } else {
            await Bun.write(`${dir}${path}`, body);
        }
}
