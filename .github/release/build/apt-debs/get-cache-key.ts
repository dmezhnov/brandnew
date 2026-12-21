/**
 * The cache key of the files in the output of `apt-get --print-uris`, whose lines are
 * '<uri>' <file> <size> <hash>. The mirror in the URI does not matter; "" = no files.
 */
export function getCacheKey(uris: string): string {
    const files: string[] = uris
        .split('\n')
        .filter((l) => l.startsWith("'"))
        .map((l) => l.replace(/^'[^']*' /, '').trim())
        .sort();

    if (!files.length) return '';

    const hash: Bun.CryptoHasher = new Bun.CryptoHasher('sha256').update(
        files.join('\n'),
    );

    return `apt-${hash.digest('hex')}`;
}
