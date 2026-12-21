/**
 * The text of targets.toml with the hashes of the files of NetBSD as NetBSD publishes them:
 * Renovate changes only the release in their links. `read` returns the text at a link.
 */
export async function getNewSums(
    text: string,
    read: (url: string) => Promise<string>,
): Promise<string> {
    const files = text.matchAll(
        /url = "(https:\/\/cdn\.netbsd\.org\/[^"]+\/)([^"/]+)"\nsha512 = "([0-9a-f]+)"/g,
    );
    let now = text;

    for (const [old, dir = '', name = '', sum = ''] of files) {
        const sums = await read(`${dir}SHA512`);
        const line = sums
            .split('\n')
            .find((l) => l.startsWith(`SHA512 (${name}) = `));
        const newSum = line?.split(' = ')[1]?.trim() ?? '';

        if (!/^[0-9a-f]{128}$/.test(newSum))
            throw new Error(`${dir}SHA512 has no hash of ${name}`);

        now = now.replace(old, () => old.replace(sum, () => newSum));
    }

    return now;
}
