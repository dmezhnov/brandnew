/** The texts of the lock files that mise update writes anew, by their names. */
export async function readLocks(dir: string): Promise<Map<string, string>> {
    const texts: Map<string, string> = new Map<string, string>();

    for (const name of ['Cargo.lock', 'bun.lock'])
        texts.set(name, await Bun.file(`${dir}/${name}`).text());

    return texts;
}
