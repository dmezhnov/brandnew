/** What is wrong with the hash of the file from the URL, or "". */
export function getWrongHash(
    url: string,
    data: ArrayBuffer,
    algorithm: 'sha256' | 'sha512',
    expected: string,
): string {
    const got: string = new Bun.CryptoHasher(algorithm)
        .update(data)
        .digest('hex');

    return got === expected
        ? ''
        : `${url}: ${algorithm} ${got}, expected ${expected}`;
}
