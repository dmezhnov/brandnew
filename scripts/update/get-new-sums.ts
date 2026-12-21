/**
 * The text of targets.toml with the hashes of the files of NetBSD as NetBSD publishes them:
 * Renovate changes only the release in their links. `read` returns the text at a link.
 */
export async function getNewSums(
    text: string,
    read: (url: string) => Promise<string>,
): Promise<string> {
    const files: RegExpStringIterator<RegExpExecArray> = text.matchAll(
        /url = "(https:\/\/cdn\.netbsd\.org\/[^"]+\/)([^"/]+)"\nsha512 = "([0-9a-f]+)"/g,
    );
    let now: string = text;

    for (const [old, dir = '', name = '', sum = ''] of files) {
        const sums: string = await read(`${dir}SHA512`);
        const line: string | undefined = sums
            .split('\n')
            .find((l) => l.startsWith(`SHA512 (${name}) = `));
        const newSum: string = line?.split(' = ')[1]?.trim() ?? '';

        if (!/^[0-9a-f]{128}$/.test(newSum))
            throw new Error(`${dir}SHA512 has no hash of ${name}`);

        now = now.replace(old, () => old.replace(sum, () => newSum));
    }

    return now;
}
